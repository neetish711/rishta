import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { canViewProfile } from "@/lib/permissions";
import { findMatches } from "@/lib/matching";
import { calculateAge } from "@/lib/utils";

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const page = parseInt(searchParams.get("page") ?? "1");
  const limit = 20;
  const offset = (page - 1) * limit;

  // Filter params
  const genderFilter = searchParams.get("gender");
  const minAge = searchParams.get("minAge");
  const maxAge = searchParams.get("maxAge");
  const state = searchParams.get("state");
  const caste = searchParams.get("caste");
  const diet = searchParams.get("diet");

  // Get seeker's profile for personalised matching
  const myProfile = await db.matrimonialProfile.findFirst({
    where: { ownerId: session.user.id, status: "ACTIVE" },
    select: { id: true },
  });

  let results;

  if (myProfile) {
    // Personalised matching
    const matches = await findMatches(myProfile.id, limit, offset);
    results = matches.map(({ profile, score }) => ({
      id: profile.id,
      displayName: profile.displayName,
      age: calculateAge(profile.dateOfBirth),
      gender: profile.gender,
      currentCity: profile.currentCity,
      currentState: profile.currentState,
      caste: profile.caste,
      highestEducation: profile.highestEducation,
      occupation: profile.occupation,
      heightCm: profile.heightCm,
      communityId: profile.communityId,
      matchScore: score,
    }));
  } else {
    // Generic discovery without personalisation
    const now = new Date();
    const whereClause: Record<string, unknown> = {
      status: "ACTIVE",
      consentGiven: true,
    };

    if (genderFilter) whereClause.gender = genderFilter;
    if (state) whereClause.currentState = state;
    if (caste) whereClause.caste = { contains: caste };
    if (diet) whereClause.diet = diet;

    if (minAge || maxAge) {
      whereClause.dateOfBirth = {};
      if (maxAge) (whereClause.dateOfBirth as Record<string, Date>).gte = new Date(now.getFullYear() - parseInt(maxAge), now.getMonth(), now.getDate());
      if (minAge) (whereClause.dateOfBirth as Record<string, Date>).lte = new Date(now.getFullYear() - parseInt(minAge), now.getMonth(), now.getDate());
    }

    // Exclude own profile owner
    whereClause.ownerId = { not: session.user.id };

    const profiles = await db.matrimonialProfile.findMany({
      where: whereClause,
      take: limit,
      skip: offset,
      orderBy: { publishedAt: "desc" },
    });

    results = profiles.map((p) => ({
      id: p.id,
      displayName: p.displayName,
      age: calculateAge(p.dateOfBirth),
      gender: p.gender,
      currentCity: p.currentCity,
      currentState: p.currentState,
      caste: p.caste,
      highestEducation: p.highestEducation,
      occupation: p.occupation,
      heightCm: p.heightCm,
      communityId: p.communityId,
      matchScore: null,
    }));
  }

  // Filter by view permissions
  const viewable = await Promise.all(
    results.map(async (r) => {
      const canView = await canViewProfile(session.user.id, r.id);
      return canView ? r : null;
    })
  );

  return NextResponse.json({
    profiles: viewable.filter(Boolean),
    page,
    hasMore: results.length === limit,
  });
}
