import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

type RouteContext = { params: Promise<{ communityId: string }> };

export async function POST(req: NextRequest, { params }: RouteContext) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

  const { communityId } = await params;

  const community = await db.community.findUnique({
    where: { id: communityId, isActive: true },
    select: { id: true, membershipType: true },
  });

  if (!community) return NextResponse.json({ error: "Community not found" }, { status: 404 });

  const existing = await db.communityMembership.findUnique({
    where: { communityId_userId: { communityId, userId: session.user.id } },
  });

  if (existing) {
    return NextResponse.json({ status: existing.status, alreadyMember: true });
  }

  const status = community.membershipType === "OPEN" ? "APPROVED" : "PENDING";

  const membership = await db.communityMembership.create({
    data: {
      communityId,
      userId: session.user.id,
      status,
    },
  });

  return NextResponse.json({ status: membership.status }, { status: 201 });
}

export async function DELETE(req: NextRequest, { params }: RouteContext) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

  const { communityId } = await params;

  await db.communityMembership.deleteMany({
    where: { communityId, userId: session.user.id },
  });

  return NextResponse.json({ left: true });
}
