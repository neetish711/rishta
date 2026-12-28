import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { hasProfilePermission } from "@/lib/permissions";
import { createNotification } from "@/lib/notifications";
import { z } from "zod";

const createSchema = z.object({
  seekerProfileId: z.string(),
  targetProfileId: z.string(),
  message: z.string().max(500).optional(),
});

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

  const body = await req.json();
  const { seekerProfileId, targetProfileId, message } = createSchema.parse(body);

  if (seekerProfileId === targetProfileId) {
    return NextResponse.json({ error: "Cannot introduce a profile to itself" }, { status: 400 });
  }

  // Check permission to request introductions on seeker's behalf
  const canIntroduce = await hasProfilePermission(
    session.user.id,
    seekerProfileId,
    "REQUEST_INTRODUCTIONS"
  );
  if (!canIntroduce) {
    return NextResponse.json({ error: "No permission to request introductions for this profile" }, { status: 403 });
  }

  // Check target profile is active and consent given
  const target = await db.matrimonialProfile.findFirst({
    where: { id: targetProfileId, status: "ACTIVE", consentGiven: true },
    select: { id: true, ownerId: true },
  });
  if (!target) {
    return NextResponse.json({ error: "Target profile not found or not available" }, { status: 404 });
  }

  // Check for existing introduction
  const existing = await db.introduction.findFirst({
    where: {
      OR: [
        { seekerProfileId, targetProfileId },
        { seekerProfileId: targetProfileId, targetProfileId: seekerProfileId },
      ],
    },
  });
  if (existing) {
    return NextResponse.json({ error: "An introduction already exists between these profiles" }, { status: 409 });
  }

  // Check blocks
  const seeker = await db.matrimonialProfile.findUnique({
    where: { id: seekerProfileId },
    select: { ownerId: true },
  });
  if (!seeker) return NextResponse.json({ error: "Seeker profile not found" }, { status: 404 });

  const block = await db.block.findFirst({
    where: {
      OR: [
        { initiatorId: seeker.ownerId, targetId: target.ownerId },
        { initiatorId: target.ownerId, targetId: seeker.ownerId },
      ],
    },
  });
  if (block) return NextResponse.json({ error: "Cannot introduce blocked profiles" }, { status: 403 });

  const intro = await db.introduction.create({
    data: {
      seekerProfileId,
      targetProfileId,
      initiatedBy: session.user.id,
      status: "PENDING",
      message,
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
    },
  });

  // Notify target profile owner
  await createNotification({
    userId: target.ownerId,
    type: "INTRODUCTION_REQUEST",
    title: "New introduction request",
    body: "Someone is interested in connecting with you. Please review the introduction request.",
    data: { introductionId: intro.id },
  });

  return NextResponse.json({ introduction: intro }, { status: 201 });
}

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

  // Get user's profile
  const profile = await db.matrimonialProfile.findFirst({
    where: { ownerId: session.user.id },
    select: { id: true },
  });

  if (!profile) return NextResponse.json({ introductions: [] });

  const introductions = await db.introduction.findMany({
    where: {
      OR: [
        { seekerProfileId: profile.id },
        { targetProfileId: profile.id },
      ],
    },
    include: {
      seekerProfile: { select: { id: true, displayName: true, currentCity: true, currentState: true } },
      targetProfile: { select: { id: true, displayName: true, currentCity: true, currentState: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ introductions });
}
