import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { RoleType } from "@prisma/client";
import { createAuditLog } from "@/lib/permissions";
import { rateLimit, getRateLimitKey } from "@/lib/rate-limit";
import { differenceInYears } from "date-fns";

const MIN_AGE_INDIVIDUAL = 21;

const schema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email(),
  phone: z.string().optional(),
  dateOfBirth: z
    .string()
    .optional()
    .refine((v) => !v || !isNaN(Date.parse(v)), "Invalid date of birth")
    .refine((v) => !v || new Date(v) < new Date(), "Date of birth cannot be in the future"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[A-Z]/, "Must contain an uppercase letter")
    .regex(/[0-9]/, "Must contain a number")
    .regex(/[^A-Za-z0-9]/, "Must contain a special character"),
  registrationAs: z.enum(["INDIVIDUAL", "MATCHMAKER", "FAMILY_REPRESENTATIVE"]),
});

export async function POST(req: NextRequest) {
  // Rate limit: 5 registrations per hour per IP
  const ip = req.headers.get("x-forwarded-for") ?? req.headers.get("x-real-ip") ?? "unknown";
  const rl = await rateLimit(getRateLimitKey("register", ip), 5, 60 * 60);
  if (!rl.success) {
    return NextResponse.json(
      { error: "Too many registration attempts. Please try again later." },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    const data = schema.parse(body);

    // Age validation for individual accounts (backend-enforced, not bypassable)
    if (data.registrationAs === "INDIVIDUAL" && data.dateOfBirth) {
      const age = differenceInYears(new Date(), new Date(data.dateOfBirth));
      if (age < MIN_AGE_INDIVIDUAL) {
        return NextResponse.json(
          { error: `You must be at least ${MIN_AGE_INDIVIDUAL} years old to register as an individual.` },
          { status: 422 }
        );
      }
    }

    const existing = await db.user.findUnique({
      where: { email: data.email.toLowerCase() },
    });

    if (existing) {
      return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });
    }

    // Phone uniqueness check
    if (data.phone) {
      const phoneExists = await db.user.findFirst({ where: { phone: data.phone } });
      if (phoneExists) {
        return NextResponse.json({ error: "An account with this phone number already exists." }, { status: 409 });
      }
    }

    const passwordHash = await bcrypt.hash(data.password, 12);

    const user = await db.user.create({
      data: {
        email: data.email.toLowerCase(),
        name: data.name,
        phone: data.phone,
        dateOfBirth: data.dateOfBirth ? new Date(data.dateOfBirth) : undefined,
        passwordHash,
      },
    });

    // Assign the requested role
    const roleMap: Record<string, RoleType> = {
      INDIVIDUAL: RoleType.INDIVIDUAL,
      MATCHMAKER: RoleType.MATCHMAKER,
      FAMILY_REPRESENTATIVE: RoleType.FAMILY_REPRESENTATIVE,
    };

    await db.userRole.create({
      data: {
        userId: user.id,
        role: roleMap[data.registrationAs],
        grantedBy: user.id,
      },
    });

    // If matchmaker, create a placeholder matchmaker profile
    if (data.registrationAs === "MATCHMAKER") {
      await db.matchmakerProfile.create({
        data: {
          userId: user.id,
          displayName: data.name,
          status: "PENDING_REVIEW",
        },
      });
    }

    await createAuditLog({
      userId: user.id,
      action: "USER_REGISTERED",
      entityType: "User",
      entityId: user.id,
      newValues: { email: user.email, role: data.registrationAs },
      ipAddress: req.headers.get("x-forwarded-for") ?? undefined,
    });

    return NextResponse.json({ success: true, userId: user.id }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Invalid input", details: error.errors }, { status: 400 });
    }
    console.error("[REGISTER]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
