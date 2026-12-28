import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { createAuditLog } from "@/lib/permissions";
import { z } from "zod";

const schema = z.object({
  action: z.enum(["PUBLISH", "UNPUBLISH"]),
});

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ profileId: string }> }
) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

  const { profileId } = await params;
  const body = await req.json();
  const { action } = schema.parse(body);

  const profile = await db.matrimonialProfile.findUnique({
    where: { id: profileId },
    select: { id: true, ownerId: true, status: true },
  });

  if (!profile) return NextResponse.json({ error: "Profile not found" }, { status: 404 });
  if (profile.ownerId !== session.user.id) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const updated = await db.matrimonialProfile.update({
    where: { id: profileId },
    data: {
      consentGiven: action === "PUBLISH",
      consentGivenAt: action === "PUBLISH" ? new Date() : null,
      consentMethod: action === "PUBLISH" ? "DIGITAL" : null,
      status: action === "PUBLISH" ? "ACTIVE" : "INACTIVE",
      publishedAt: action === "PUBLISH" ? new Date() : null,
    },
  });

  await db.consentRecord.create({
    data: {
      profileId,
      action: action === "PUBLISH" ? "CONSENT_TO_PUBLISH" : "CONSENT_WITHDRAWN",
      consentedTo: action === "PUBLISH" ? "PROFILE_PUBLICATION" : "PROFILE_UNPUBLICATION",
      consentedBy: session.user.id,
      method: "DIGITAL",
      ipAddress: req.headers.get("x-forwarded-for") ?? undefined,
    },
  });

  await createAuditLog({
    userId: session.user.id,
    action: action === "PUBLISH" ? "PROFILE_PUBLISHED" : "PROFILE_UNPUBLISHED",
    entityType: "MatrimonialProfile",
    entityId: profileId,
    newValues: { status: updated.status, consentGiven: updated.consentGiven },
    ipAddress: req.headers.get("x-forwarded-for") ?? undefined,
  });

  return NextResponse.json({ success: true, status: updated.status });
}
