import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { canViewProfile, hasProfilePermission, createAuditLog } from "@/lib/permissions";
import { z } from "zod";

const updateSchema = z.object({
  displayName: z.string().min(2).max(100).optional(),
  dateOfBirth: z.string().optional(),
  gender: z.enum(["MALE", "FEMALE", "OTHER"]).optional(),
  maritalStatus: z.enum(["NEVER_MARRIED", "DIVORCED", "WIDOWED", "ANNULLED"]).optional(),
  nativePlace: z.string().optional(),
  nativeDistrict: z.string().optional(),
  nativeState: z.string().optional(),
  currentCity: z.string().optional(),
  currentState: z.string().optional(),
  currentCountry: z.string().optional(),
  caste: z.string().optional(),
  subCaste: z.string().optional(),
  gotra: z.string().optional(),
  motherTongue: z.string().optional(),
  religion: z.string().optional(),
  heightCm: z.number().int().min(100).max(250).optional(),
  complexion: z.string().optional(),
  bodyType: z.string().optional(),
  highestEducation: z.string().optional(),
  educationField: z.string().optional(),
  occupation: z.string().optional(),
  employerType: z.string().optional(),
  annualIncome: z.string().optional(),
  diet: z.string().optional(),
  smoking: z.string().optional(),
  drinking: z.string().optional(),
  aboutMe: z.string().max(2000).optional(),
  familyType: z.string().optional(),
  familyStatus: z.string().optional(),
  fatherOccupation: z.string().optional(),
  motherOccupation: z.string().optional(),
  siblings: z.string().optional(),
  languages: z.string().optional(),
  partnerPreferences: z.string().optional(),
  communityId: z.string().optional(),
  profileVisibility: z.enum(["PUBLIC", "MEMBERS_ONLY", "MATCHMAKERS_ONLY", "PRIVATE"]).optional(),
  hidePhone: z.boolean().optional(),
  hideEmail: z.boolean().optional(),
  hideExactLocation: z.boolean().optional(),
});

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ profileId: string }> }
) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

  const { profileId } = await params;

  const canView = await canViewProfile(session.user.id, profileId);
  if (!canView) return NextResponse.json({ error: "Profile not found or not accessible" }, { status: 404 });

  const profile = await db.matrimonialProfile.findUnique({
    where: { id: profileId },
    include: {
      photos: { orderBy: { isPrimary: "desc" } },
      community: { select: { id: true, name: true } },
    },
  });

  if (!profile) return NextResponse.json({ error: "Not found" }, { status: 404 });

  return NextResponse.json({ profile });
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ profileId: string }> }
) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

  const { profileId } = await params;

  const canEdit = await hasProfilePermission(session.user.id, profileId, "EDIT_PROFILE");
  if (!canEdit) return NextResponse.json({ error: "No permission to edit this profile" }, { status: 403 });

  const body = await req.json();
  const data = updateSchema.parse(body);

  const updateData: Record<string, unknown> = { ...data };
  if (data.dateOfBirth) updateData.dateOfBirth = new Date(data.dateOfBirth);

  // Visibility and privacy settings only allowed by owner
  const profile = await db.matrimonialProfile.findUnique({ where: { id: profileId }, select: { ownerId: true } });
  if (!profile) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const isOwner = profile.ownerId === session.user.id;
  if (!isOwner) {
    delete updateData.profileVisibility;
    delete updateData.hidePhone;
    delete updateData.hideEmail;
    delete updateData.hideExactLocation;
  }

  const updated = await db.matrimonialProfile.update({
    where: { id: profileId },
    data: updateData,
  });

  await createAuditLog({
    userId: session.user.id,
    action: "PROFILE_UPDATED",
    entityType: "MatrimonialProfile",
    entityId: profileId,
    newValues: data,
    ipAddress: req.headers.get("x-forwarded-for") ?? undefined,
  });

  return NextResponse.json({ profile: updated });
}
