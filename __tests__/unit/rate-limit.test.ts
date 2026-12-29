/**
 * Tests for the DB-backed rate limiter.
 *
 * The Prisma client is mocked so these tests run without a real database.
 * They validate the business logic: windowing, counting, and fail-open behaviour.
 */

import { rateLimit, getRateLimitKey } from "@/lib/rate-limit";

// Mock the Prisma client
jest.mock("@/lib/db", () => ({
  db: {
    rateLimitEntry: {
      findUnique: jest.fn(),
      upsert: jest.fn(),
      update: jest.fn(),
      deleteMany: jest.fn(),
    },
  },
}));

import { db } from "@/lib/db";

const mockDb = db.rateLimitEntry as {
  findUnique: jest.Mock;
  upsert: jest.Mock;
  update: jest.Mock;
  deleteMany: jest.Mock;
};

beforeEach(() => {
  jest.clearAllMocks();
});

describe("rateLimit — new window", () => {
  it("allows first request in a fresh window and returns remaining = limit - 1", async () => {
    mockDb.findUnique.mockResolvedValue(null);
    mockDb.upsert.mockResolvedValue({ key: "test:user", count: 1, resetAt: new Date(Date.now() + 60_000) });

    const result = await rateLimit("test:user", 5, 60);

    expect(result.success).toBe(true);
    expect(result.remaining).toBe(4);
    expect(result.limit).toBe(5);
  });

  it("starts a new window when previous window has expired", async () => {
    const expiredResetAt = new Date(Date.now() - 1_000);
    mockDb.findUnique.mockResolvedValue({ key: "test:user", count: 5, resetAt: expiredResetAt });
    mockDb.upsert.mockResolvedValue({ key: "test:user", count: 1, resetAt: new Date(Date.now() + 60_000) });

    const result = await rateLimit("test:user", 5, 60);

    expect(result.success).toBe(true);
    expect(result.remaining).toBe(4);
    expect(mockDb.upsert).toHaveBeenCalledTimes(1);
  });
});

describe("rateLimit — existing window", () => {
  it("allows requests under the limit", async () => {
    const futureResetAt = new Date(Date.now() + 30_000);
    mockDb.findUnique.mockResolvedValue({ key: "test:user", count: 2, resetAt: futureResetAt });
    mockDb.update.mockResolvedValue({ count: 3, resetAt: futureResetAt });

    const result = await rateLimit("test:user", 5, 60);

    expect(result.success).toBe(true);
    expect(result.remaining).toBe(2);
  });

  it("denies requests at exactly the limit", async () => {
    const futureResetAt = new Date(Date.now() + 30_000);
    mockDb.findUnique.mockResolvedValue({ key: "test:user", count: 5, resetAt: futureResetAt });
    mockDb.update.mockResolvedValue({ count: 6, resetAt: futureResetAt });

    const result = await rateLimit("test:user", 5, 60);

    expect(result.success).toBe(false);
    expect(result.remaining).toBe(0);
  });

  it("denies requests over the limit", async () => {
    const futureResetAt = new Date(Date.now() + 30_000);
    mockDb.findUnique.mockResolvedValue({ key: "test:user", count: 10, resetAt: futureResetAt });
    mockDb.update.mockResolvedValue({ count: 11, resetAt: futureResetAt });

    const result = await rateLimit("test:user", 5, 60);

    expect(result.success).toBe(false);
    expect(result.remaining).toBe(0);
  });
});

describe("rateLimit — fail-open on DB error", () => {
  it("returns success=true if the database throws an error", async () => {
    mockDb.findUnique.mockRejectedValue(new Error("DB connection error"));

    const result = await rateLimit("test:user", 5, 60);

    expect(result.success).toBe(true);
  });
});

describe("getRateLimitKey", () => {
  it("produces a namespaced key", () => {
    expect(getRateLimitKey("register", "abc123")).toBe("register:abc123");
  });
});
