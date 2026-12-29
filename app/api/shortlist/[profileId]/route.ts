import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { canViewProfile } from "@/lib/permissions";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ profileId: string }> }
) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

  const { profileId } = await params;

  // Verify the target profile is viewable
  const canView = await canViewProfile(session.user.id, profileId);
  if (!canView) return NextResponse.json({ error: "Profile not found" }, { status: 404 });

  // Cannot shortlist own profile
  const profile = await db.matrimonialProfile.findUnique({
    where: { id: profileId },
    select: { ownerId: true },
  });
  if (!profile) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (profile.ownerId === session.user.id) {
    return NextResponse.json({ error: "Cannot shortlist your own profile" }, { status: 400 });
  }

  const body = await req.json().catch(() => ({}));
  const note = typeof body.note === "string" ? body.note.slice(0, 500) : undefined;

  const shortlist = await db.shortlist.upsert({
    where: { userId_profileId: { userId: session.user.id, profileId } },
    update: { note },
    create: { userId: session.user.id, profileId, note },
  });

  return NextResponse.json({ shortlisted: true, id: shortlist.id });
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ profileId: string }> }
) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

  const { profileId } = await params;

  await db.shortlist.deleteMany({
    where: { userId: session.user.id, profileId },
  });

  return NextResponse.json({ shortlisted: false });
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ profileId: string }> }
) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

  const { profileId } = await params;

  const item = await db.shortlist.findUnique({
    where: { userId_profileId: { userId: session.user.id, profileId } },
    select: { id: true, createdAt: true, note: true },
  });

  return NextResponse.json({ shortlisted: !!item, item: item ?? null });
}
