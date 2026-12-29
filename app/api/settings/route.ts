import { NextResponse } from "next/server";
import { db } from "@/lib/db";

// Public endpoint — returns non-sensitive platform settings for use in layouts and pages
export async function GET() {
  const settings = await db.platformSettings.upsert({
    where: { id: "singleton" },
    create: { id: "singleton" },
    update: {},
    select: {
      appName: true,
      appTagline: true,
      appDescription: true,
      supportEmail: true,
      supportPhone: true,
      logoUrl: true,
      heroBadge: true,
      heroHeading: true,
      heroTagline: true,
      heroCTAPrimary: true,
      heroCTASecondary: true,
      heroSubtext: true,
      ctaHeading: true,
      ctaBody: true,
      socialTwitter: true,
      socialInstagram: true,
      socialFacebook: true,
      socialLinkedIn: true,
      socialYouTube: true,
      enableRegistration: true,
      maintenanceMode: true,
      maintenanceMessage: true,
    },
  });

  return NextResponse.json({ settings });
}
