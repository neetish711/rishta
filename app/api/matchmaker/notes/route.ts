import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { z } from "zod";

const schema = z.object({
  profileId: z.string(),
  content: z.string().min(1).max(5000),
});

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

  // Must have MATCHMAKER role
  const hasRole = await db.userRole.findFirst({
    where: { userId: session.user.id, role: "MATCHMAKER", isActive: true },
  });
  if (!hasRole) return NextResponse.json({ error: "Requires MATCHMAKER role" }, { status: 403 });

  // Get MatchmakerProfile
  const matchmakerProfile = await db.matchmakerProfile.findFirst({
    where: { userId: session.user.id },
    select: { id: true },
  });
  if (!matchmakerProfile) return NextResponse.json({ error: "Matchmaker profile not found" }, { status: 404 });

  const body = await req.json();
  const { profileId, content } = schema.parse(body);

  // Must manage this profile
  const manages = await db.profileManager.findFirst({
    where: { managerId: session.user.id, profileId, isActive: true },
  });
  if (!manages) return NextResponse.json({ error: "You do not manage this profile" }, { status: 403 });

  // Upsert note (schema has @@unique([matchmakerId, profileId]))
  const note = await db.matchmakerNote.upsert({
    where: {
      matchmakerId_profileId: {
        matchmakerId: matchmakerProfile.id,
        profileId,
      },
    },
    create: {
      matchmakerId: matchmakerProfile.id,
      profileId,
      content,
    },
    update: {
      content,
      updatedAt: new Date(),
    },
  });

  return NextResponse.json({ note }, { status: 200 });
}

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

  const matchmakerProfile = await db.matchmakerProfile.findFirst({
    where: { userId: session.user.id },
    select: { id: true },
  });
  if (!matchmakerProfile) return NextResponse.json({ notes: [] });

  const { searchParams } = new URL(req.url);
  const profileId = searchParams.get("profileId");

  const where: Record<string, unknown> = { matchmakerId: matchmakerProfile.id };
  if (profileId) where.profileId = profileId;

  const notes = await db.matchmakerNote.findMany({
    where,
    orderBy: { updatedAt: "desc" },
    take: 50,
  });

  return NextResponse.json({ notes });
}
