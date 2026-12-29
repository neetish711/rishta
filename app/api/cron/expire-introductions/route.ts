/**
 * POST /api/cron/expire-introductions
 *
 * Expires introductions whose `expiresAt` has passed and that are still in
 * an active/pending state. Must be called by a trusted external scheduler
 * (cron service, Vercel Cron, GitHub Actions) using the CRON_SECRET header.
 *
 * Authentication: Bearer token matching CRON_SECRET environment variable.
 *
 * Safe to call repeatedly — idempotent. No notifications sent twice because
 * we only process PENDING / SEEKER_APPROVED / TARGET_PENDING / BOTH_APPROVED
 * statuses. CONTACT_SHARED introductions are not expired here.
 */

import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { createAuditLog } from "@/lib/permissions";

const EXPIRABLE_STATUSES = [
  "PENDING",
  "SEEKER_APPROVED",
  "TARGET_PENDING",
  "BOTH_APPROVED",
] as const;

export async function POST(req: NextRequest) {
  // Verify cron secret
  const authHeader = req.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET;

  if (!cronSecret) {
    // If CRON_SECRET is not set, only allow requests from localhost in development
    const host = req.headers.get("host") ?? "";
    if (process.env.NODE_ENV !== "development" || !host.startsWith("localhost")) {
      return NextResponse.json(
        { error: "CRON_SECRET not configured. Set it to enable scheduled expiry." },
        { status: 503 }
      );
    }
  } else if (authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
  }

  const now = new Date();

  // Find all expired introductions still in active states
  const expiredIntros = await db.introduction.findMany({
    where: {
      expiresAt: { lte: now },
      status: { in: EXPIRABLE_STATUSES as unknown as "PENDING"[] },
    },
    include: {
      seekerProfile: {
        select: { ownerId: true, displayName: true },
      },
      targetProfile: {
        select: { ownerId: true, displayName: true },
      },
    },
  });

  if (expiredIntros.length === 0) {
    return NextResponse.json({ expired: 0, message: "No introductions to expire." });
  }

  const ids = expiredIntros.map((i) => i.id);

  // Batch update to EXPIRED
  await db.introduction.updateMany({
    where: { id: { in: ids } },
    data: { status: "EXPIRED" },
  });

  // Send notifications to both parties and log
  for (const intro of expiredIntros) {
    // Notification to seeker
    await db.notification.create({
      data: {
        userId: intro.seekerProfile.ownerId,
        type: "SYSTEM",
        title: "Introduction expired",
        body: `Your introduction with ${intro.targetProfile.displayName} has expired without a response.`,
        data: JSON.stringify({ introductionId: intro.id }),
      },
    });

    // Notification to target
    await db.notification.create({
      data: {
        userId: intro.targetProfile.ownerId,
        type: "SYSTEM",
        title: "Introduction expired",
        body: `An introduction request from ${intro.seekerProfile.displayName} has expired.`,
        data: JSON.stringify({ introductionId: intro.id }),
      },
    });

    // Audit log
    await createAuditLog({
      action: "INTRODUCTION_EXPIRED",
      entityType: "Introduction",
      entityId: intro.id,
      newValues: {
        previousStatus: intro.status,
        expiredAt: now.toISOString(),
        seekerProfileId: intro.seekerProfileId,
        targetProfileId: intro.targetProfileId,
      },
    });
  }

  return NextResponse.json({
    expired: expiredIntros.length,
    ids,
    message: `${expiredIntros.length} introduction${expiredIntros.length !== 1 ? "s" : ""} expired.`,
  });
}

/**
 * GET — health check / dry-run count without actually expiring anything.
 * Also requires CRON_SECRET.
 */
export async function GET(req: NextRequest) {
  const authHeader = req.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET;

  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
  }

  const now = new Date();
  const count = await db.introduction.count({
    where: {
      expiresAt: { lte: now },
      status: { in: EXPIRABLE_STATUSES as unknown as "PENDING"[] },
    },
  });

  return NextResponse.json({ pending: count, now: now.toISOString() });
}
