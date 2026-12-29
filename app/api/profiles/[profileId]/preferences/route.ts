import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { hasProfilePermission, createAuditLog } from "@/lib/permissions";
import { z } from "zod";

const preferencesSchema = z.object({
  ageMin: z.number().int().min(18).max(99).optional(),
  ageMax: z.number().int().min(18).max(99).optional(),
  heightMinCm: z.number().int().min(100).max(250).optional(),
  heightMaxCm: z.number().int().min(100).max(250).optional(),
  locations: z.array(z.string()).optional(),
  education: z.string().optional(),
  diet: z.string().optional(),
  smoking: z.string().optional(),
  drinking: z.string().optional(),
  maritalStatus: z.array(z.string()).optional(),
});

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ profileId: string }> }
) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

  const { profileId } = await params;

  const canManage = await hasProfilePermission(
    session.user.id,
    profileId,
    "MANAGE_PREFERENCES"
  );
  if (!canManage) {
    return NextResponse.json({ error: "No permission to view preferences" }, { status: 403 });
  }

  const preferences = await db.matchPreference.findUnique({
    where: { profileId },
  });

  return NextResponse.json({ preferences });
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ profileId: string }> }
) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

  const { profileId } = await params;

  const canManage = await hasProfilePermission(
    session.user.id,
    profileId,
    "MANAGE_PREFERENCES"
  );
  if (!canManage) {
    return NextResponse.json({ error: "No permission to manage preferences" }, { status: 403 });
  }

  const body = await req.json();
  const data = preferencesSchema.parse(body);

  // Build the update/create payload, serialising arrays as JSON strings
  const upsertData: Record<string, unknown> = {};

  if (data.ageMin !== undefined) upsertData.ageMin = data.ageMin;
  if (data.ageMax !== undefined) upsertData.ageMax = data.ageMax;
  if (data.heightMinCm !== undefined) upsertData.heightMinCm = data.heightMinCm;
  if (data.heightMaxCm !== undefined) upsertData.heightMaxCm = data.heightMaxCm;
  if (data.education !== undefined) upsertData.education = data.education || null;
  if (data.diet !== undefined) upsertData.diet = data.diet || null;
  if (data.smoking !== undefined) upsertData.smoking = data.smoking || null;
  if (data.drinking !== undefined) upsertData.drinking = data.drinking || null;

  // Arrays stored as JSON strings in the SQLite database
  if (data.locations !== undefined) {
    upsertData.locations = data.locations.length ? JSON.stringify(data.locations) : null;
  }
  if (data.maritalStatus !== undefined) {
    upsertData.maritalStatus = data.maritalStatus.length
      ? JSON.stringify(data.maritalStatus)
      : null;
  }

  const preferences = await db.matchPreference.upsert({
    where: { profileId },
    create: {
      profileId,
      ...upsertData,
    },
    update: upsertData,
  });

  await createAuditLog({
    userId: session.user.id,
    action: "PREFERENCES_UPDATED",
    entityType: "MatchPreference",
    entityId: preferences.id,
    newValues: data,
    ipAddress: req.headers.get("x-forwarded-for") ?? undefined,
  });

  return NextResponse.json({ preferences });
}
