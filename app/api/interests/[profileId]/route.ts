import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { canViewProfile, createAuditLog } from "@/lib/permissions";
import { createNotification } from "@/lib/notifications";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ profileId: string }> }
) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

  const { profileId } = await params;

  const canView = await canViewProfile(session.user.id, profileId);
  if (!canView) return NextResponse.json({ error: "Profile not found" }, { status: 404 });

  const targetProfile = await db.matrimonialProfile.findUnique({
    where: { id: profileId },
    select: { id: true, ownerId: true, displayName: true, status: true },
  });
  if (!targetProfile || targetProfile.status !== "ACTIVE") {
    return NextResponse.json({ error: "Profile not available" }, { status: 404 });
  }
  if (targetProfile.ownerId === session.user.id) {
    return NextResponse.json({ error: "Cannot express interest in your own profile" }, { status: 400 });
  }

  const body = await req.json().catch(() => ({}));
  const message = typeof body.message === "string" ? body.message.slice(0, 500) : undefined;

  const interest = await db.interest.upsert({
    where: { fromUserId_toProfileId: { fromUserId: session.user.id, toProfileId: profileId } },
    update: { status: "PENDING", message },
    create: {
      fromUserId: session.user.id,
      toProfileId: profileId,
      message,
      status: "PENDING",
    },
  });

  // Notify the target profile owner
  const sender = await db.user.findUnique({
    where: { id: session.user.id },
    select: { name: true },
  });

  await createNotification({
    userId: targetProfile.ownerId,
    type: "INTEREST_RECEIVED",
    title: "Someone expressed interest",
    body: `${sender?.name ?? "A member"} has expressed interest in your profile.`,
    data: { interestId: interest.id, fromUserId: session.user.id },
  });

  await createAuditLog({
    userId: session.user.id,
    action: "INTEREST_EXPRESSED",
    entityType: "Interest",
    entityId: interest.id,
    ipAddress: req.headers.get("x-forwarded-for") ?? undefined,
  });

  return NextResponse.json({ interested: true, id: interest.id });
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ profileId: string }> }
) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

  const { profileId } = await params;

  await db.interest.deleteMany({
    where: { fromUserId: session.user.id, toProfileId: profileId },
  });

  return NextResponse.json({ interested: false });
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ profileId: string }> }
) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

  const { profileId } = await params;

  const interest = await db.interest.findUnique({
    where: { fromUserId_toProfileId: { fromUserId: session.user.id, toProfileId: profileId } },
    select: { id: true, status: true, createdAt: true },
  });

  return NextResponse.json({ interested: !!interest, interest: interest ?? null });
}
