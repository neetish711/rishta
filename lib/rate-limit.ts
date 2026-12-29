/**
 * Persistent rate limiter backed by the application database.
 *
 * Uses SQLite atomic upsert to maintain counters that survive server restarts
 * and work correctly in multi-instance deployments (within SQLite's single-
 * writer constraint — swap for Redis/Upstash in a true multi-instance setup).
 *
 * Each rate-limit window is stored as a RateLimitEntry record keyed by
 * `{prefix}:{identifier}`. Expired entries are pruned lazily on read.
 */

import { db } from "@/lib/db";

export interface RateLimitResult {
  success: boolean;
  limit: number;
  remaining: number;
  resetAt: number;
}

export async function rateLimit(
  key: string,
  limit: number,
  windowSeconds: number
): Promise<RateLimitResult> {
  const now = new Date();
  const windowMs = windowSeconds * 1000;
  const windowEnd = new Date(now.getTime() + windowMs);

  try {
    // Find existing entry
    const existing = await db.rateLimitEntry.findUnique({ where: { key } });

    if (!existing || existing.resetAt < now) {
      // New window — upsert with count=1
      await db.rateLimitEntry.upsert({
        where: { key },
        create: { key, count: 1, resetAt: windowEnd },
        update: { count: 1, resetAt: windowEnd },
      });
      return {
        success: true,
        limit,
        remaining: limit - 1,
        resetAt: windowEnd.getTime(),
      };
    }

    // Increment atomically
    const updated = await db.rateLimitEntry.update({
      where: { key },
      data: { count: { increment: 1 } },
      select: { count: true, resetAt: true },
    });

    const remaining = Math.max(0, limit - updated.count);
    return {
      success: updated.count <= limit,
      limit,
      remaining,
      resetAt: updated.resetAt.getTime(),
    };
  } catch {
    // On DB error, fail open (allow the request) to avoid blocking legitimate traffic
    return { success: true, limit, remaining: 1, resetAt: Date.now() + windowMs };
  }
}

export function getRateLimitKey(prefix: string, identifier: string): string {
  return `${prefix}:${identifier}`;
}

/** Remove all expired entries — call from a periodic cleanup job */
export async function pruneExpiredRateLimits(): Promise<number> {
  const result = await db.rateLimitEntry.deleteMany({
    where: { resetAt: { lt: new Date() } },
  });
  return result.count;
}
