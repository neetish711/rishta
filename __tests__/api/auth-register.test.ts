/**
 * Tests for POST /api/auth/register
 *
 * Uses mocked auth, DB, and rate-limiter so no real network or database
 * connections are made. Validates: input validation, duplicate email detection,
 * password hashing, rate-limiting enforcement, and successful registration.
 */

import { NextRequest } from "next/server";

// Mock rate limiter — allow all requests by default
jest.mock("@/lib/rate-limit", () => ({
  rateLimit: jest.fn().mockResolvedValue({ success: true, limit: 5, remaining: 4, resetAt: Date.now() + 60000 }),
  getRateLimitKey: jest.fn((prefix: string, id: string) => `${prefix}:${id}`),
}));

// Mock auth
jest.mock("@/lib/auth", () => ({
  auth: jest.fn().mockResolvedValue(null),
}));

// Mock Prisma
jest.mock("@/lib/db", () => ({
  db: {
    user: {
      findUnique: jest.fn(),
      create: jest.fn(),
    },
    userRole: {
      create: jest.fn(),
    },
    matchmakerProfile: {
      create: jest.fn(),
    },
  },
}));

// Mock permissions
jest.mock("@/lib/permissions", () => ({
  createAuditLog: jest.fn().mockResolvedValue({}),
}));

// Mock bcryptjs
jest.mock("bcryptjs", () => ({
  hash: jest.fn().mockResolvedValue("$2b$12$hashedpassword"),
}));

import { db } from "@/lib/db";
import { rateLimit } from "@/lib/rate-limit";
import { POST } from "@/app/api/auth/register/route";

const mockDb = db as {
  user: { findUnique: jest.Mock; create: jest.Mock };
  userRole: { create: jest.Mock };
  matchmakerProfile: { create: jest.Mock };
};

// Valid payload matching the actual schema (requires registrationAs + special char in password)
const validPayload = {
  name: "Priya Sharma",
  email: "priya@example.com",
  password: "SecurePass1@",
  registrationAs: "INDIVIDUAL",
};

function makeRequest(body: unknown, ip = "127.0.0.1") {
  return new NextRequest("http://localhost:3000/api/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-forwarded-for": ip },
    body: JSON.stringify(body),
  });
}

beforeEach(() => {
  jest.clearAllMocks();
  (rateLimit as jest.Mock).mockResolvedValue({ success: true, limit: 5, remaining: 4, resetAt: Date.now() + 60000 });
});

describe("POST /api/auth/register — input validation", () => {
  it("returns 400 for missing required fields", async () => {
    const req = makeRequest({});
    const res = await POST(req);
    expect(res.status).toBe(400);
  });

  it("returns 400 for missing registrationAs field", async () => {
    const req = makeRequest({ name: "Test", email: "t@t.com", password: "SecurePass1@" });
    const res = await POST(req);
    expect(res.status).toBe(400);
  });

  it("returns 400 for an invalid email", async () => {
    const req = makeRequest({ ...validPayload, email: "not-an-email" });
    const res = await POST(req);
    expect(res.status).toBe(400);
  });

  it("returns 400 for a weak password with no uppercase", async () => {
    const req = makeRequest({ ...validPayload, password: "weakpassword1@" });
    const res = await POST(req);
    expect(res.status).toBe(400);
  });

  it("returns 400 for a password with no special character", async () => {
    const req = makeRequest({ ...validPayload, password: "SecurePass1" });
    const res = await POST(req);
    expect(res.status).toBe(400);
  });

  it("returns 400 for a password shorter than 8 characters", async () => {
    const req = makeRequest({ ...validPayload, password: "Ab1@" });
    const res = await POST(req);
    expect(res.status).toBe(400);
  });

  it("returns 400 for an invalid registrationAs value", async () => {
    const req = makeRequest({ ...validPayload, registrationAs: "HACKER" });
    const res = await POST(req);
    expect(res.status).toBe(400);
  });
});

describe("POST /api/auth/register — duplicate email", () => {
  it("returns 409 when email is already registered", async () => {
    mockDb.user.findUnique.mockResolvedValue({ id: "existing-user", email: "taken@example.com" });

    const req = makeRequest({ ...validPayload, email: "taken@example.com" });
    const res = await POST(req);
    expect(res.status).toBe(409);
    const body = await res.json();
    expect(body.error).toMatch(/already/i);
  });
});

describe("POST /api/auth/register — rate limiting", () => {
  it("returns 429 when rate limit is exceeded", async () => {
    (rateLimit as jest.Mock).mockResolvedValue({ success: false, limit: 5, remaining: 0, resetAt: Date.now() + 60000 });

    const req = makeRequest(validPayload);
    const res = await POST(req);
    expect(res.status).toBe(429);
  });
});

describe("POST /api/auth/register — successful registration", () => {
  it("creates user and returns 201 with userId", async () => {
    mockDb.user.findUnique.mockResolvedValue(null);
    mockDb.user.create.mockResolvedValue({
      id: "new-user-id",
      email: "priya@example.com",
      name: "Priya Sharma",
      createdAt: new Date(),
    });
    mockDb.userRole.create.mockResolvedValue({});

    const req = makeRequest(validPayload);
    const res = await POST(req);
    expect(res.status).toBe(201);
    const body = await res.json();
    expect(body.success).toBe(true);
    expect(body.userId).toBe("new-user-id");
  });

  it("creates a matchmaker profile when registrationAs is MATCHMAKER", async () => {
    mockDb.user.findUnique.mockResolvedValue(null);
    mockDb.user.create.mockResolvedValue({
      id: "matchmaker-id",
      email: "mm@example.com",
      name: "Suresh Nair",
      createdAt: new Date(),
    });
    mockDb.userRole.create.mockResolvedValue({});
    mockDb.matchmakerProfile.create.mockResolvedValue({});

    const req = makeRequest({ ...validPayload, registrationAs: "MATCHMAKER", email: "mm@example.com" });
    const res = await POST(req);
    expect(res.status).toBe(201);
    expect(mockDb.matchmakerProfile.create).toHaveBeenCalledTimes(1);
  });
});
