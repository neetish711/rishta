import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { z } from "zod";

const settingsSchema = z.object({
  appName: z.string().min(1).max(100).optional(),
  appTagline: z.string().max(200).optional(),
  appDescription: z.string().max(500).optional(),
  supportEmail: z.string().email().optional(),
  supportPhone: z.string().max(20).optional().nullable(),
  businessAddress: z.string().max(300).optional().nullable(),
  logoUrl: z.string().url().optional().nullable(),

  heroBadge: z.string().max(100).optional(),
  heroHeading: z.string().max(300).optional(),
  heroTagline: z.string().max(500).optional(),
  heroCTAPrimary: z.string().max(60).optional(),
  heroCTASecondary: z.string().max(60).optional(),
  heroSubtext: z.string().max(200).optional(),
  ctaHeading: z.string().max(200).optional(),
  ctaBody: z.string().max(400).optional(),

  socialTwitter: z.string().url().optional().nullable(),
  socialInstagram: z.string().url().optional().nullable(),
  socialFacebook: z.string().url().optional().nullable(),
  socialLinkedIn: z.string().url().optional().nullable(),
  socialYouTube: z.string().url().optional().nullable(),

  enableRegistration: z.boolean().optional(),
  enablePayments: z.boolean().optional(),
  enableMessaging: z.boolean().optional(),
  enableCommunities: z.boolean().optional(),

  maintenanceMode: z.boolean().optional(),
  maintenanceMessage: z.string().max(500).optional().nullable(),
  introductionExpiryDays: z.number().int().min(7).max(90).optional(),
});

async function requireAdmin(req: NextRequest) {
  const session = await auth();
  if (!session) return null;
  const role = await db.userRole.findFirst({
    where: { userId: session.user.id, role: "PLATFORM_ADMIN", isActive: true },
  });
  return role ? session : null;
}

export async function GET(req: NextRequest) {
  const session = await requireAdmin(req);
  if (!session) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const settings = await db.platformSettings.upsert({
    where: { id: "singleton" },
    create: { id: "singleton" },
    update: {},
  });

  return NextResponse.json({ settings });
}

export async function PATCH(req: NextRequest) {
  const session = await requireAdmin(req);
  if (!session) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json();
  const data = settingsSchema.parse(body);

  const settings = await db.platformSettings.upsert({
    where: { id: "singleton" },
    create: { id: "singleton", ...data, updatedBy: session.user.id },
    update: { ...data, updatedBy: session.user.id },
  });

  await db.auditLog.create({
    data: {
      userId: session.user.id,
      action: "PLATFORM_SETTINGS_UPDATED",
      entityType: "PlatformSettings",
      entityId: "singleton",
      newValues: JSON.stringify(data),
      ipAddress: req.headers.get("x-forwarded-for") ?? undefined,
    },
  });

  return NextResponse.json({ settings });
}
