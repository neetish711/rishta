import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { createAuditLog } from "@/lib/permissions";
import { z } from "zod";
import { differenceInYears } from "date-fns";

const MIN_AGE = 21;

const createProfileSchema = z.object({
  displayName: z.string().min(2).max(100),
  dateOfBirth: z.string().refine((v) => {
    if (isNaN(Date.parse(v))) return false;
    const dob = new Date(v);
    if (dob > new Date()) return false;
    return true;
  }, "Invalid date of birth"),
  gender: z.enum(["MALE", "FEMALE", "OTHER"]),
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
  communityId: z.string().optional(),
});

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

  const body = await req.json();
  const data = createProfileSchema.parse(body);

  // Backend age validation — cannot be bypassed via API
  const dob = new Date(data.dateOfBirth);
  const age = differenceInYears(new Date(), dob);
  if (age < MIN_AGE) {
    return NextResponse.json(
      { error: `You must be at least ${MIN_AGE} years old to create a matrimonial profile.` },
      { status: 422 }
    );
  }

  const existing = await db.matrimonialProfile.findFirst({
    where: { ownerId: session.user.id },
    select: { id: true },
  });

  if (existing) {
    return NextResponse.json(
      { error: "You already have a profile. Use PUT to update it.", profileId: existing.id },
      { status: 409 }
    );
  }

  const profile = await db.matrimonialProfile.create({
    data: {
      ownerId: session.user.id,
      displayName: data.displayName,
      dateOfBirth: new Date(data.dateOfBirth),
      gender: data.gender,
      status: "DRAFT",
      consentGiven: false,
      nativePlace: data.nativePlace,
      nativeDistrict: data.nativeDistrict,
      nativeState: data.nativeState,
      currentCity: data.currentCity,
      currentState: data.currentState,
      currentCountry: data.currentCountry ?? "IN",
      caste: data.caste,
      subCaste: data.subCaste,
      gotra: data.gotra,
      motherTongue: data.motherTongue,
      religion: data.religion,
      heightCm: data.heightCm,
      complexion: data.complexion,
      bodyType: data.bodyType,
      highestEducation: data.highestEducation,
      educationField: data.educationField,
      occupation: data.occupation,
      employerType: data.employerType,
      annualIncome: data.annualIncome,
      diet: data.diet,
      smoking: data.smoking,
      drinking: data.drinking,
      aboutMe: data.aboutMe,
      familyType: data.familyType,
      familyStatus: data.familyStatus,
      fatherOccupation: data.fatherOccupation,
      motherOccupation: data.motherOccupation,
      siblings: data.siblings,
      communityId: data.communityId,
    },
  });

  await createAuditLog({
    userId: session.user.id,
    action: "PROFILE_CREATED",
    entityType: "MatrimonialProfile",
    entityId: profile.id,
    ipAddress: req.headers.get("x-forwarded-for") ?? undefined,
  });

  return NextResponse.json({ profile }, { status: 201 });
}
