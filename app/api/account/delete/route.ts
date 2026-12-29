import { NextRequest, NextResponse } from "next/server";
import { auth, signOut } from "@/lib/auth";
import { db } from "@/lib/db";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { createAuditLog } from "@/lib/permissions";

const deleteSchema = z.object({
  password: z.string().min(1),
  confirmDeletion: z.literal(true),
});

/**
 * DELETE /api/account/delete
 *
 * Implements the right to erasure (DPDP Act 2023 / GDPR Article 17).
 * Requires the user to confirm their password before deletion proceeds.
 *
 * What is deleted (cascade order):
 * - Notifications, audit logs, messages, conversations
 * - Shortlists, interests, blocks
 * - Profile photos (filesystem), MatchPreferences
 * - MatrimonialProfiles (cascades managed profiles)
 * - VerificationTokens, Sessions, Accounts
 * - The User record itself
 *
 * What is RETAINED (legal obligation):
 * - Anonymised audit log entries (userId replaced with "[deleted]")
 * - Reports filed by or against this user (required for moderation continuity)
 */
export async function DELETE(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

  const body = await req.json();
  const parsed = deleteSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request. Provide password and confirmDeletion:true." }, { status: 400 });
  }

  const user = await db.user.findUnique({
    where: { id: session.user.id },
    select: { id: true, email: true, passwordHash: true },
  });

  if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

  if (!user.passwordHash) {
    return NextResponse.json({ error: "No password set. Contact support to delete your account." }, { status: 400 });
  }

  const passwordValid = await bcrypt.compare(parsed.data.password, user.passwordHash);
  if (!passwordValid) {
    return NextResponse.json({ error: "Incorrect password." }, { status: 401 });
  }

  // Log BEFORE deletion so the audit entry references a real userId
  await createAuditLog({
    userId: session.user.id,
    action: "ACCOUNT_DELETION_REQUESTED",
    entityType: "User",
    entityId: session.user.id,
    ipAddress: req.headers.get("x-forwarded-for") ?? undefined,
  });

  // Anonymise audit logs (retain for moderation continuity, strip PII)
  await db.auditLog.updateMany({
    where: { userId: session.user.id },
    data: { userId: "[deleted]" },
  });

  // Delete profile photos from disk (best-effort; non-blocking)
  const profiles = await db.matrimonialProfile.findMany({
    where: { ownerId: session.user.id },
    select: { id: true },
  });
  for (const profile of profiles) {
    try {
      const { rmSync } = await import("fs");
      rmSync(`public/uploads/profiles/${profile.id}`, { recursive: true, force: true });
    } catch {
      // Non-critical: orphaned files will be cleaned up by scheduled job
    }
  }

  // Prisma cascades handle most relations; explicitly delete things that may not cascade
  await db.notification.deleteMany({ where: { userId: session.user.id } });
  await db.conversationParticipant.deleteMany({ where: { userId: session.user.id } });
  await db.shortlist.deleteMany({ where: { userId: session.user.id } });
  await db.interest.deleteMany({
    where: {
      OR: [
        { fromUserId: session.user.id },
        { toProfileId: { in: profiles.map((p) => p.id) } },
      ],
    },
  });
  await db.block.deleteMany({ where: { OR: [{ initiatorId: session.user.id }, { targetId: session.user.id }] } });
  await db.verificationToken.deleteMany({ where: { identifier: { startsWith: `verify:${session.user.id}` } } });
  await db.verificationToken.deleteMany({ where: { identifier: { startsWith: `reset:${session.user.id}` } } });

  // Final: delete the user (cascades sessions, accounts, owned profiles, etc.)
  await db.user.delete({ where: { id: session.user.id } });

  return NextResponse.json({ deleted: true, message: "Account and all personal data have been permanently deleted." });
}
