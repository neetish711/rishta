/**
 * GET /api/account/export
 *
 * Implements the right to data portability (DPDP Act 2023 / GDPR Article 20).
 * Returns all personal data held about the requesting user as a JSON archive.
 *
 * Security:
 * - Authentication required (session)
 * - Only returns the requesting user's own data
 * - Private matchmaker notes are excluded (belong to the matchmaker)
 * - Other users' private contact information is excluded
 * - Request is logged to audit log
 *
 * Legal note: This export does NOT constitute full legal compliance with
 * DPDP Act 2023. A qualified Indian lawyer must review before public launch.
 */

import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { createAuditLog } from "@/lib/permissions";
import { rateLimit, getRateLimitKey } from "@/lib/rate-limit";

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

  // Rate limit: 3 exports per 24 hours per user
  const rl = await rateLimit(getRateLimitKey("data-export", session.user.id), 3, 24 * 60 * 60);
  if (!rl.success) {
    return NextResponse.json(
      { error: "Too many export requests. Please wait 24 hours before requesting another export." },
      { status: 429 }
    );
  }

  // Load all user data
  const [user, profiles, conversations, notifications, subscriptions, reportsFiled] =
    await Promise.all([
      db.user.findUnique({
        where: { id: session.user.id },
        select: {
          id: true,
          email: true,
          name: true,
          phone: true,
          createdAt: true,
          updatedAt: true,
          lastLoginAt: true,
          emailVerified: true,
          isActive: true,
        },
      }),
      db.matrimonialProfile.findMany({
        where: { ownerId: session.user.id },
        include: {
          photos: {
            select: { id: true, url: true, isPrimary: true, uploadedAt: true },
          },
          preferences: true,
          managers: {
            select: {
              id: true,
              managerId: true,
              isActive: true,
              createdAt: true,
              permissions: {
                select: { permission: true, grantedAt: true, isActive: true },
              },
            },
          },
          consentRecords: {
            select: {
              action: true,
              consentedTo: true,
              method: true,
              createdAt: true,
            },
          },
          introductionsAsSeeker: {
            select: {
              id: true,
              status: true,
              message: true,
              createdAt: true,
              updatedAt: true,
              expiresAt: true,
              targetProfile: { select: { displayName: true } },
            },
          },
          introductionsAsTarget: {
            select: {
              id: true,
              status: true,
              createdAt: true,
              updatedAt: true,
              seekerProfile: { select: { displayName: true } },
            },
          },
        },
      }),
      db.conversationParticipant.findMany({
        where: { userId: session.user.id },
        include: {
          conversation: {
            include: {
              messages: {
                where: { senderId: session.user.id },
                select: {
                  id: true,
                  content: true,
                  contentType: true,
                  createdAt: true,
                  isDeleted: true,
                },
                orderBy: { createdAt: "asc" },
              },
              participants: {
                select: { userId: true },
              },
            },
          },
        },
      }),
      db.notification.findMany({
        where: { userId: session.user.id },
        select: {
          id: true,
          type: true,
          title: true,
          body: true,
          isRead: true,
          createdAt: true,
        },
        orderBy: { createdAt: "desc" },
        take: 500,
      }),
      db.subscription.findMany({
        where: { userId: session.user.id },
        include: {
          plan: { select: { name: true, type: true } },
          payments: {
            select: {
              id: true,
              amountInr: true,
              status: true,
              provider: true,
              paidAt: true,
              createdAt: true,
            },
          },
        },
      }),
      db.report.findMany({
        where: { reportedBy: session.user.id },
        select: {
          id: true,
          category: true,
          description: true,
          status: true,
          createdAt: true,
          resolvedAt: true,
          resolution: true,
        },
      }),
    ]);

  if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

  // Shortlists
  const shortlists = await db.shortlist.findMany({
    where: { userId: session.user.id },
    select: {
      id: true,
      note: true,
      createdAt: true,
      profile: { select: { displayName: true } },
    },
  });

  // Build export
  const exportData = {
    exportedAt: new Date().toISOString(),
    exportedBy: session.user.email,
    notice:
      "This export contains personal data we hold about your account. " +
      "It is provided for data portability purposes under applicable privacy law. " +
      "Third-party data (other users' private information) is not included.",
    account: user,
    matrimonialProfiles: profiles.map((p) => ({
      ...p,
      // Strip internal IDs from manager records for privacy
      managers: p.managers.map((m) => ({
        ...m,
        managerId: "[redacted for privacy]",
      })),
    })),
    conversations: conversations.map((cp) => ({
      conversationId: cp.conversationId,
      joinedAt: cp.joinedAt,
      type: cp.conversation.type,
      participantCount: cp.conversation.participants.length,
      myMessages: cp.conversation.messages,
    })),
    notifications: notifications,
    subscriptions: subscriptions.map((s) => ({
      planName: s.plan.name,
      planType: s.plan.type,
      status: s.status,
      startDate: s.startDate,
      endDate: s.endDate,
      createdAt: s.createdAt,
      payments: s.payments,
    })),
    shortlists: shortlists.map((s) => ({
      profileName: s.profile.displayName,
      note: s.note,
      savedAt: s.createdAt,
    })),
    reportsFiled,
  };

  // Audit log the export request
  await createAuditLog({
    userId: session.user.id,
    action: "DATA_EXPORT_REQUESTED",
    entityType: "User",
    entityId: session.user.id,
    ipAddress: req.headers.get("x-forwarded-for") ?? undefined,
  });

  const filename = `rishta-data-export-${session.user.id.slice(0, 8)}-${Date.now()}.json`;

  return new NextResponse(JSON.stringify(exportData, null, 2), {
    status: 200,
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store, no-cache, must-revalidate",
    },
  });
}
