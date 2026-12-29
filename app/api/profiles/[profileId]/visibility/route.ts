import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { z } from "zod";
import { VisibilityLevel } from "@prisma/client";

type Params = { params: Promise<{ profileId: string }> };

const updateSchema = z.object({
  fields: z.record(z.string(), z.nativeEnum(VisibilityLevel)),
});

export async function GET(req: NextRequest, { params }: Params) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

  const { profileId } = await params;

  const profile = await db.matrimonialProfile.findUnique({
    where: { id: profileId, ownerId: session.user.id },
  });
  if (!profile) return NextResponse.json({ error: "Profile not found" }, { status: 404 });

  const visibilities = await db.profileFieldVisibility.findMany({
    where: { profileId },
  });

  return NextResponse.json({ visibilities });
}

export async function PUT(req: NextRequest, { params }: Params) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

  const { profileId } = await params;

  const profile = await db.matrimonialProfile.findUnique({
    where: { id: profileId, ownerId: session.user.id },
  });
  if (!profile) return NextResponse.json({ error: "Profile not found" }, { status: 404 });

  const body = await req.json();
  const { fields } = updateSchema.parse(body);

  // Upsert visibility for each field in a transaction
  await db.$transaction(
    Object.entries(fields).map(([fieldName, visibility]) =>
      db.profileFieldVisibility.upsert({
        where: { profileId_fieldName: { profileId, fieldName } },
        create: { profileId, fieldName, visibility },
        update: { visibility },
      })
    )
  );

  const updated = await db.profileFieldVisibility.findMany({ where: { profileId } });
  return NextResponse.json({ visibilities: updated });
}
