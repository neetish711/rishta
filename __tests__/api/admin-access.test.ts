/**
 * Tests for admin-only access control.
 *
 * Verifies that admin API endpoints reject unauthenticated requests (401)
 * and non-admin authenticated users (403), and accept admin users.
 */

import { NextRequest } from "next/server";

jest.mock("@/lib/auth", () => ({
  auth: jest.fn(),
}));

jest.mock("@/lib/db", () => ({
  db: {
    userRole: {
      findFirst: jest.fn(),
      findMany: jest.fn(),
    },
    user: {
      findMany: jest.fn(),
      count: jest.fn(),
    },
    report: {
      findMany: jest.fn(),
      count: jest.fn(),
    },
    matrimonialProfile: {
      findUnique: jest.fn(),
      update: jest.fn(),
    },
    auditLog: {
      create: jest.fn(),
    },
  },
}));

import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { GET as getReports } from "@/app/api/reports/route";
import { PATCH as patchProfile } from "@/app/api/admin/profiles/[profileId]/route";

const mockAuth = auth as jest.Mock;
const mockDb = db as {
  userRole: { findFirst: jest.Mock; findMany: jest.Mock };
  user: { findMany: jest.Mock; count: jest.Mock };
  report: { findMany: jest.Mock; count: jest.Mock };
  matrimonialProfile: { findUnique: jest.Mock; update: jest.Mock };
  auditLog: { create: jest.Mock };
};

function makeAdminSession() {
  return { user: { id: "admin-user-id", email: "admin@rishta.dev", roles: ["PLATFORM_ADMIN"] } };
}

function makeUserSession() {
  return { user: { id: "regular-user-id", email: "user@rishta.dev", roles: ["INDIVIDUAL"] } };
}

beforeEach(() => {
  jest.clearAllMocks();
});

describe("GET /api/reports — access control", () => {
  it("returns 401 for unauthenticated requests", async () => {
    mockAuth.mockResolvedValue(null);
    const req = new NextRequest("http://localhost:3000/api/reports");
    const res = await getReports(req);
    expect(res.status).toBe(401);
  });

  it("returns 403 for a non-admin authenticated user", async () => {
    mockAuth.mockResolvedValue(makeUserSession());
    mockDb.userRole.findFirst.mockResolvedValue(null); // Not an admin

    const req = new NextRequest("http://localhost:3000/api/reports");
    const res = await getReports(req);
    expect(res.status).toBe(403);
  });

  it("returns 200 for an admin user", async () => {
    mockAuth.mockResolvedValue(makeAdminSession());
    mockDb.userRole.findFirst.mockResolvedValue({ id: "role-id", role: "PLATFORM_ADMIN" });
    mockDb.report.findMany.mockResolvedValue([]);
    mockDb.report.count.mockResolvedValue(0);

    const req = new NextRequest("http://localhost:3000/api/reports");
    const res = await getReports(req);
    expect(res.status).toBe(200);
  });
});

describe("PATCH /api/admin/profiles/[profileId] — access control", () => {
  function makeRequest(body: unknown) {
    return new NextRequest("http://localhost:3000/api/admin/profiles/profile-123", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  }

  it("returns 401 for unauthenticated requests", async () => {
    mockAuth.mockResolvedValue(null);
    const req = makeRequest({ action: "suspend" });
    const res = await patchProfile(req, { params: Promise.resolve({ profileId: "profile-123" }) });
    expect(res.status).toBe(401);
  });

  it("returns 403 for a non-admin user", async () => {
    mockAuth.mockResolvedValue(makeUserSession());
    mockDb.userRole.findFirst.mockResolvedValue(null);

    const req = makeRequest({ action: "suspend" });
    const res = await patchProfile(req, { params: Promise.resolve({ profileId: "profile-123" }) });
    expect(res.status).toBe(403);
  });

  it("returns 400 for an invalid action", async () => {
    mockAuth.mockResolvedValue(makeAdminSession());
    mockDb.userRole.findFirst.mockResolvedValue({ id: "role-id", role: "PLATFORM_ADMIN" });

    const req = makeRequest({ action: "invalid_action" });
    const res = await patchProfile(req, { params: Promise.resolve({ profileId: "profile-123" }) });
    expect(res.status).toBe(400);
  });

  it("returns 200 and creates audit log for valid admin action", async () => {
    mockAuth.mockResolvedValue(makeAdminSession());
    mockDb.userRole.findFirst.mockResolvedValue({ id: "role-id", role: "PLATFORM_ADMIN" });
    mockDb.matrimonialProfile.findUnique.mockResolvedValue({ id: "profile-123", status: "ACTIVE" });
    mockDb.matrimonialProfile.update.mockResolvedValue({ id: "profile-123", status: "SUSPENDED" });
    mockDb.auditLog.create.mockResolvedValue({});

    const req = makeRequest({ action: "suspend" });
    const res = await patchProfile(req, { params: Promise.resolve({ profileId: "profile-123" }) });
    expect(res.status).toBe(200);
    expect(mockDb.auditLog.create).toHaveBeenCalledTimes(1);
  });
});
