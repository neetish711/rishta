import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { createAuditLog } from "@/lib/permissions";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ userId: string }> }
) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

  const { userId: targetUserId } = await params;

  if (targetUserId === session.user.id) {
    return NextResponse.json({ error: "Cannot block yourself" }, { status: 400 });
  }

  const targetUser = await db.user.findUnique({
    where: { id: targetUserId },
    select: { id: true },
  });
  if (!targetUser) return NextResponse.json({ error: "User not found" }, { status: 404 });

  const body = await req.json().catch(() => ({}));
  const reason = typeof body.reason === "string" ? body.reason.slice(0, 500) : undefined;

  await db.block.upsert({
    where: { initiatorId_targetId: { initiatorId: session.user.id, targetId: targetUserId } },
    update: { reason },
    create: { initiatorId: session.user.id, targetId: targetUserId, reason },
  });

  await createAuditLog({
    userId: session.user.id,
    action: "USER_BLOCKED",
    entityType: "User",
    entityId: targetUserId,
    ipAddress: req.headers.get("x-forwarded-for") ?? undefined,
  });

  return NextResponse.json({ blocked: true });
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ userId: string }> }
) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

  const { userId: targetUserId } = await params;

  await db.block.deleteMany({
    where: { initiatorId: session.user.id, targetId: targetUserId },
  });

  return NextResponse.json({ blocked: false });
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ userId: string }> }
) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

  const { userId: targetUserId } = await params;

  const block = await db.block.findUnique({
    where: { initiatorId_targetId: { initiatorId: session.user.id, targetId: targetUserId } },
    select: { id: true, createdAt: true },
  });

  return NextResponse.json({ blocked: !!block });
}
