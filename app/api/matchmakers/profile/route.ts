import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { z } from "zod";

const updateSchema = z.object({
  displayName: z.string().min(2).max(100).optional(),
  businessName: z.string().max(100).optional(),
  bio: z.string().max(2000).optional(),
  experience: z.string().max(1000).optional(),
  yearsOfExperience: z.number().int().min(0).max(60).optional(),
  specializations: z.string().max(500).optional(),
  languages: z.string().max(500).optional(),
  website: z.string().url().optional().or(z.literal("")),
  serviceStartingPriceInr: z.number().int().min(0).optional(),
});

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

  const profile = await db.matchmakerProfile.findUnique({
    where: { userId: session.user.id },
    include: {
      serviceAreasList: true,
      services: { where: { isActive: true }, orderBy: { priceInr: "asc" } },
      kycDocuments: { orderBy: { submittedAt: "desc" } },
    },
  });

  if (!profile) return NextResponse.json({ error: "No matchmaker profile found" }, { status: 404 });
  return NextResponse.json({ profile });
}

export async function PATCH(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

  const profile = await db.matchmakerProfile.findUnique({ where: { userId: session.user.id } });
  if (!profile) return NextResponse.json({ error: "No matchmaker profile found" }, { status: 404 });

  const body = await req.json();
  const data = updateSchema.parse(body);

  const updated = await db.matchmakerProfile.update({
    where: { id: profile.id },
    data: {
      ...data,
      website: data.website || undefined,
    },
  });

  return NextResponse.json({ profile: updated });
}
