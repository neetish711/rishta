/**
 * Tests for data isolation between users.
 *
 * Verifies that users cannot access, modify, or delete other users' data.
 * Critical for a matrimonial platform where profiles contain sensitive
 * personal information.
 */

import { NextRequest } from "next/server";

jest.mock("@/lib/auth", () => ({
  auth: jest.fn(),
}));

jest.mock("@/lib/db", () => ({
  db: {
    matrimonialProfile: {
      findUnique: jest.fn(),
      update: jest.fn(),
    },
    profileManager: {
      findFirst: jest.fn(),
    },
    userRole: {
      findFirst: jest.fn(),
    },
    auditLog: {
      create: jest.fn(),
    },
  },
}));

jest.mock("@/lib/permissions", () => ({
  hasProfilePermission: jest.fn(),
  canViewProfile: jest.fn(),
  createAuditLog: jest.fn(),
}));

import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { hasProfilePermission } from "@/lib/permissions";
import { PUT } from "@/app/api/profiles/[profileId]/route";

const mockAuth = auth as jest.Mock;
const mockHasPermission = hasProfilePermission as jest.Mock;
const mockDb = db as {
  matrimonialProfile: { findUnique: jest.Mock; update: jest.Mock };
  profileManager: { findFirst: jest.Mock };
  userRole: { findFirst: jest.Mock };
  auditLog: { create: jest.Mock };
};

function makeSession(userId: string) {
  return { user: { id: userId, email: `${userId}@test.com`, roles: ["INDIVIDUAL"] } };
}

beforeEach(() => {
  jest.clearAllMocks();
});

describe("PUT /api/profiles/[profileId] — ownership and permission", () => {
  function makeRequest(body: unknown) {
    return new NextRequest("http://localhost:3000/api/profiles/profile-owner-1", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  }

  it("returns 401 when not authenticated", async () => {
    mockAuth.mockResolvedValue(null);

    const res = await PUT(makeRequest({}), {
      params: Promise.resolve({ profileId: "profile-owner-1" }),
    });
    expect(res.status).toBe(401);
  });

  it("returns 403 when user has no permission for the profile", async () => {
    mockAuth.mockResolvedValue(makeSession("attacker-user"));
    mockHasPermission.mockResolvedValue(false);

    const res = await PUT(makeRequest({ displayName: "Hacked Name" }), {
      params: Promise.resolve({ profileId: "profile-owner-1" }),
    });
    expect(res.status).toBe(403);
  });

  it("allows update when user has EDIT_PROFILE permission", async () => {
    mockAuth.mockResolvedValue(makeSession("manager-user"));
    mockHasPermission.mockResolvedValue(true);
    mockDb.matrimonialProfile.findUnique.mockResolvedValue({
      id: "profile-owner-1",
      ownerId: "owner-user",
    });
    mockDb.matrimonialProfile.update.mockResolvedValue({
      id: "profile-owner-1",
      displayName: "Updated Name",
    });
    mockDb.auditLog.create.mockResolvedValue({});

    const res = await PUT(makeRequest({ displayName: "Updated Name" }), {
      params: Promise.resolve({ profileId: "profile-owner-1" }),
    });
    expect(res.status).toBe(200);
  });

  it("strips privacy fields when non-owner edits the profile", async () => {
    mockAuth.mockResolvedValue(makeSession("manager-user"));
    mockHasPermission.mockResolvedValue(true);
    mockDb.matrimonialProfile.findUnique.mockResolvedValue({
      id: "profile-owner-1",
      ownerId: "owner-user", // manager-user is not the owner
    });
    mockDb.matrimonialProfile.update.mockResolvedValue({ id: "profile-owner-1" });
    mockDb.auditLog.create.mockResolvedValue({});

    const res = await PUT(makeRequest({
      displayName: "Updated Name",
      hidePhone: false,
      profileVisibility: "PUBLIC",
    }), {
      params: Promise.resolve({ profileId: "profile-owner-1" }),
    });

    expect(res.status).toBe(200);
    // Verify privacy fields were stripped from the update call
    const updateCall = mockDb.matrimonialProfile.update.mock.calls[0][0];
    expect(updateCall.data.hidePhone).toBeUndefined();
    expect(updateCall.data.profileVisibility).toBeUndefined();
  });
});
