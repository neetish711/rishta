import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { formatHeight, calculateAge, INDIAN_STATES } from "@/lib/utils";
import { Search, Heart, BookmarkPlus, User, MapPin, GraduationCap, Briefcase } from "lucide-react";
import { findMatches } from "@/lib/matching";

export default async function MatchesPage() {
  const session = await auth();
  if (!session) return null;

  const myProfile = await db.matrimonialProfile.findFirst({
    where: { ownerId: session.user.id, status: "ACTIVE" },
    select: { id: true },
  });

  let matches: { profile: ProfileType; score: number }[] = [];

  if (myProfile) {
    const result = await findMatches(myProfile.id, 20);
    matches = result.map(({ profile, score }) => ({
      profile: {
        id: profile.id,
        displayName: profile.displayName,
        dateOfBirth: profile.dateOfBirth,
        gender: profile.gender,
        currentCity: profile.currentCity,
        currentState: profile.currentState,
        caste: profile.caste,
        highestEducation: profile.highestEducation,
        occupation: profile.occupation,
        heightCm: profile.heightCm,
        communityId: profile.communityId,
      },
      score,
    }));
  } else {
    const profiles = await db.matrimonialProfile.findMany({
      where: {
        status: "ACTIVE",
        consentGiven: true,
        ownerId: { not: session.user.id },
      },
      take: 20,
      orderBy: { publishedAt: "desc" },
    });
    matches = profiles.map((p) => ({
      profile: {
        id: p.id,
        displayName: p.displayName,
        dateOfBirth: p.dateOfBirth,
        gender: p.gender,
        currentCity: p.currentCity,
        currentState: p.currentState,
        caste: p.caste,
        highestEducation: p.highestEducation,
        occupation: p.occupation,
        heightCm: p.heightCm,
        communityId: p.communityId,
      },
      score: 0,
    }));
  }

  return (
    <div className="max-w-5xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Find Matches</h1>
          <p className="text-muted-foreground text-sm mt-1">
            {myProfile
              ? "Personalised matches based on your profile and preferences."
              : "Create and publish your profile to get personalised matches."}
          </p>
        </div>
      </div>

      {!myProfile && (
        <Card className="border-brand-200 bg-brand-50">
          <CardContent className="p-4 flex items-center justify-between">
            <p className="text-sm text-brand-800">Create and publish your profile to unlock personalised matches.</p>
            <Button variant="brand" size="sm" asChild>
              <Link href="/dashboard/profile/create">Create Profile</Link>
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Search/filter bar */}
      <div className="flex gap-3 flex-wrap">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input className="pl-9" placeholder="Search by name, location…" />
        </div>
        <Select>
          <SelectTrigger className="w-36">
            <SelectValue placeholder="State" />
          </SelectTrigger>
          <SelectContent>
            {INDIAN_STATES.map((s) => (
              <SelectItem key={s} value={s}>{s}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select>
          <SelectTrigger className="w-32">
            <SelectValue placeholder="Age range" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="20-25">20–25</SelectItem>
            <SelectItem value="25-30">25–30</SelectItem>
            <SelectItem value="30-35">30–35</SelectItem>
            <SelectItem value="35-40">35–40</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Results */}
      {matches.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <User className="h-12 w-12 mx-auto mb-3 opacity-30" />
          <p className="font-medium">No profiles found</p>
          <p className="text-sm">Try adjusting your filters, or check back later as more members join.</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {matches.map(({ profile, score }) => profile && (
            <MatchCard key={profile.id} profile={profile} score={score} />
          ))}
        </div>
      )}
    </div>
  );
}

type ProfileType = {
  id: string;
  displayName: string;
  dateOfBirth: Date;
  gender: string;
  currentCity: string | null;
  currentState: string | null;
  caste: string | null;
  highestEducation: string | null;
  occupation: string | null;
  heightCm: number | null;
  communityId: string | null;
};

function MatchCard({ profile, score }: { profile: ProfileType; score: number }) {
  const age = calculateAge(profile.dateOfBirth);
  return (
    <div className="profile-card">
      {/* Photo placeholder */}
      <div className="relative h-48 bg-gradient-to-br from-brand-50 to-brand-100 flex items-center justify-center">
        <User className="h-20 w-20 text-brand-200" />
        {score > 0 && (
          <div className="absolute top-3 right-3">
            <Badge variant="brand" className="text-xs">
              {score}% match
            </Badge>
          </div>
        )}
      </div>
      <div className="p-4 space-y-3">
        <div>
          <div className="flex items-center justify-between">
            <h3 className="font-semibold">{profile.displayName}</h3>
            <span className="text-sm text-muted-foreground">{age} yrs</span>
          </div>
          <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
            <MapPin className="h-3 w-3" />
            {profile.currentCity ?? profile.currentState ?? "India"}
          </div>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {profile.highestEducation && (
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <GraduationCap className="h-3 w-3" />
              {profile.highestEducation}
            </div>
          )}
          {profile.occupation && (
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <Briefcase className="h-3 w-3" />
              {profile.occupation}
            </div>
          )}
          {profile.heightCm && (
            <span className="text-xs text-muted-foreground">{formatHeight(profile.heightCm)}</span>
          )}
        </div>
        <div className="flex gap-2">
          <Button size="sm" variant="brand" className="flex-1" asChild>
            <Link href={`/dashboard/matches/${profile.id}`}>
              View Profile
            </Link>
          </Button>
          <Button size="sm" variant="outline">
            <BookmarkPlus className="h-4 w-4" />
          </Button>
          <Button size="sm" variant="outline">
            <Heart className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
