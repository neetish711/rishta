import { db } from "@/lib/db";
import { MatrimonialProfile, MatchPreference } from "@prisma/client";
import { calculateAge, parseJsonSafely } from "@/lib/utils";

interface MatchResult {
  profileId: string;
  score: number;
  breakdown: {
    age: number;
    location: number;
    community: number;
    education: number;
    lifestyle: number;
  };
}

export async function computeMatchScore(
  seeker: MatrimonialProfile & { preferences: MatchPreference | null },
  candidate: MatrimonialProfile
): Promise<MatchResult> {
  const breakdown = {
    age: 0,
    location: 0,
    community: 0,
    education: 0,
    lifestyle: 0,
  };

  const prefs = seeker.preferences;
  if (!prefs) {
    return { profileId: candidate.id, score: 50, breakdown };
  }

  let totalWeight = 0;
  let totalScore = 0;

  // Age score (weight: 25)
  const candidateAge = calculateAge(candidate.dateOfBirth);
  if (prefs.ageMin || prefs.ageMax) {
    totalWeight += 25;
    const ageMin = prefs.ageMin ?? 18;
    const ageMax = prefs.ageMax ?? 60;
    if (candidateAge >= ageMin && candidateAge <= ageMax) {
      breakdown.age = 100;
      totalScore += 25;
    } else {
      const diff = Math.min(
        Math.abs(candidateAge - ageMin),
        Math.abs(candidateAge - ageMax)
      );
      const ageScore = Math.max(0, 100 - diff * 10);
      breakdown.age = ageScore;
      totalScore += (ageScore / 100) * 25;
    }
  }

  // Location score (weight: 20)
  const preferredLocations = parseJsonSafely<string[]>(prefs.locations, []);
  if (preferredLocations.length > 0) {
    totalWeight += 20;
    const inPreferred =
      preferredLocations.includes(candidate.currentState ?? "") ||
      preferredLocations.includes(candidate.currentCountry);
    breakdown.location = inPreferred ? 100 : 20;
    totalScore += (breakdown.location / 100) * 20;
  }

  // Community score (weight: 20)
  const preferredCommunities = parseJsonSafely<string[]>(prefs.communities, []);
  if (preferredCommunities.length > 0 && candidate.caste) {
    totalWeight += 20;
    const inPreferred = preferredCommunities.some(
      (c) =>
        c.toLowerCase() === candidate.caste?.toLowerCase() ||
        c.toLowerCase() === candidate.subCaste?.toLowerCase()
    );
    breakdown.community = inPreferred ? 100 : 10;
    totalScore += (breakdown.community / 100) * 20;
  }

  // Education score (weight: 20)
  const educationLevels = [
    "Below 10th", "10th / SSC", "12th / HSC", "Diploma",
    "Bachelor's Degree", "Master's Degree", "MBA / PGDM",
    "PhD / Doctorate", "Post Doctoral",
  ];
  if (prefs.education) {
    totalWeight += 20;
    const minEduIndex = educationLevels.indexOf(prefs.education);
    const candidateEduIndex = educationLevels.indexOf(candidate.highestEducation ?? "");
    if (candidateEduIndex >= minEduIndex) {
      breakdown.education = 100;
      totalScore += 20;
    } else if (minEduIndex - candidateEduIndex <= 2) {
      breakdown.education = 50;
      totalScore += 10;
    }
  }

  // Lifestyle score (weight: 15)
  let lifestyleScore = 0;
  let lifestyleFactors = 0;

  if (prefs.diet && candidate.diet) {
    lifestyleFactors++;
    if (prefs.diet === candidate.diet) lifestyleScore += 100;
    else if (prefs.diet === "VEG" && candidate.diet === "NON_VEG") lifestyleScore += 0;
    else lifestyleScore += 50;
  }

  if (prefs.smoking && candidate.smoking) {
    lifestyleFactors++;
    if (prefs.smoking === "NO" && candidate.smoking === "YES") lifestyleScore += 0;
    else if (prefs.smoking === candidate.smoking) lifestyleScore += 100;
    else lifestyleScore += 50;
  }

  if (lifestyleFactors > 0) {
    totalWeight += 15;
    breakdown.lifestyle = lifestyleScore / lifestyleFactors;
    totalScore += (breakdown.lifestyle / 100) * 15;
  }

  const finalScore = totalWeight > 0 ? Math.round((totalScore / totalWeight) * 100) : 50;

  return {
    profileId: candidate.id,
    score: Math.min(100, Math.max(0, finalScore)),
    breakdown,
  };
}

export async function findMatches(
  profileId: string,
  limit = 20,
  offset = 0
): Promise<{ profile: MatrimonialProfile; score: number }[]> {
  const seeker = await db.matrimonialProfile.findUnique({
    where: { id: profileId },
    include: { preferences: true },
  });

  if (!seeker) return [];

  // Build filter query for opposite gender
  const oppositeGender = seeker.gender === "MALE" ? "FEMALE" : "MALE";

  const candidates = await db.matrimonialProfile.findMany({
    where: {
      id: { not: profileId },
      ownerId: { not: seeker.ownerId },
      status: "ACTIVE",
      consentGiven: true,
      gender: oppositeGender,
    },
    take: limit * 3, // fetch more to score and sort
    skip: offset,
  });

  // Compute scores
  const scored = await Promise.all(
    candidates.map(async (candidate) => {
      const result = await computeMatchScore(seeker, candidate);
      return { profile: candidate, score: result.score };
    })
  );

  // Sort by score descending
  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}
