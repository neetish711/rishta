/**
 * Tests for Zod validation schemas used in API routes.
 * These run without network or database access — pure schema validation.
 */

import { z } from "zod";

// --- Registration schema (mirrors app/api/auth/register/route.ts) ---
const registerSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email(),
  password: z
    .string()
    .min(8)
    .regex(/[A-Z]/, "Must contain uppercase")
    .regex(/[0-9]/, "Must contain number"),
  phone: z.string().optional(),
  role: z.enum(["INDIVIDUAL", "FAMILY_REPRESENTATIVE"]).optional(),
});

describe("Registration schema", () => {
  it("accepts a valid registration payload", () => {
    const result = registerSchema.safeParse({
      name: "Priya Sharma",
      email: "priya@example.com",
      password: "SecurePass1",
    });
    expect(result.success).toBe(true);
  });

  it("rejects a name that is too short", () => {
    const result = registerSchema.safeParse({
      name: "A",
      email: "a@example.com",
      password: "SecurePass1",
    });
    expect(result.success).toBe(false);
  });

  it("rejects an invalid email", () => {
    const result = registerSchema.safeParse({
      name: "Valid Name",
      email: "not-an-email",
      password: "SecurePass1",
    });
    expect(result.success).toBe(false);
  });

  it("rejects a password shorter than 8 characters", () => {
    const result = registerSchema.safeParse({
      name: "Valid Name",
      email: "v@example.com",
      password: "Ab1",
    });
    expect(result.success).toBe(false);
  });

  it("rejects a password with no uppercase letter", () => {
    const result = registerSchema.safeParse({
      name: "Valid Name",
      email: "v@example.com",
      password: "lowercase1",
    });
    expect(result.success).toBe(false);
  });

  it("rejects a password with no digit", () => {
    const result = registerSchema.safeParse({
      name: "Valid Name",
      email: "v@example.com",
      password: "NoDigitsHere",
    });
    expect(result.success).toBe(false);
  });

  it("accepts an optional phone number", () => {
    const result = registerSchema.safeParse({
      name: "Valid Name",
      email: "v@example.com",
      password: "SecurePass1",
      phone: "9876543210",
    });
    expect(result.success).toBe(true);
  });
});

// --- Report schema (mirrors app/api/reports/route.ts) ---
const reportSchema = z.object({
  profileId: z.string().optional(),
  targetUserId: z.string().optional(),
  category: z.enum([
    "FAKE_PROFILE", "HARASSMENT", "INAPPROPRIATE_CONTENT",
    "SCAM", "UNDERAGE", "SPAM", "OTHER",
  ]),
  description: z.string().min(10).max(2000),
});

describe("Report schema", () => {
  it("accepts a valid report with profileId", () => {
    const result = reportSchema.safeParse({
      profileId: "profile-123",
      category: "FAKE_PROFILE",
      description: "This profile appears to be using stock photos.",
    });
    expect(result.success).toBe(true);
  });

  it("accepts a valid report with targetUserId", () => {
    const result = reportSchema.safeParse({
      targetUserId: "user-456",
      category: "HARASSMENT",
      description: "Sent threatening messages after I declined.",
    });
    expect(result.success).toBe(true);
  });

  it("rejects an invalid category", () => {
    const result = reportSchema.safeParse({
      profileId: "profile-123",
      category: "INVALID_CATEGORY",
      description: "Some description here",
    });
    expect(result.success).toBe(false);
  });

  it("rejects a description that is too short", () => {
    const result = reportSchema.safeParse({
      profileId: "profile-123",
      category: "SPAM",
      description: "Too short",
    });
    expect(result.success).toBe(false);
  });

  it("rejects a description that is too long", () => {
    const result = reportSchema.safeParse({
      profileId: "profile-123",
      category: "OTHER",
      description: "x".repeat(2001),
    });
    expect(result.success).toBe(false);
  });
});

// --- Password change schema ---
const passwordChangeSchema = z
  .object({
    currentPassword: z.string().min(1),
    newPassword: z
      .string()
      .min(8)
      .regex(/[A-Z]/)
      .regex(/[0-9]/),
  });

describe("Password change schema", () => {
  it("accepts valid passwords", () => {
    const result = passwordChangeSchema.safeParse({
      currentPassword: "OldPass1",
      newPassword: "NewSecure1",
    });
    expect(result.success).toBe(true);
  });

  it("rejects empty current password", () => {
    const result = passwordChangeSchema.safeParse({
      currentPassword: "",
      newPassword: "NewSecure1",
    });
    expect(result.success).toBe(false);
  });

  it("rejects weak new password", () => {
    const result = passwordChangeSchema.safeParse({
      currentPassword: "OldPass1",
      newPassword: "weak",
    });
    expect(result.success).toBe(false);
  });
});
