"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { INDIAN_STATES } from "@/lib/utils";
import {
  Search, Heart, BookmarkPlus, BookmarkCheck, User, MapPin,
  GraduationCap, Briefcase, Loader2, ChevronLeft, ChevronRight, Filter,
} from "lucide-react";

interface ProfileResult {
  id: string;
  displayName: string;
  age: number;
  gender: string;
  currentCity: string | null;
  currentState: string | null;
  caste: string | null;
  highestEducation: string | null;
  occupation: string | null;
  heightCm: number | null;
  matchScore: number | null;
  primaryPhoto?: string | null;
}

interface Props {
  hasProfile: boolean;
  initialShortlistedIds: string[];
}

export function MatchesClient({ hasProfile, initialShortlistedIds }: Props) {
  const { toast } = useToast();
  const [profiles, setProfiles] = useState<ProfileResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [shortlistedIds, setShortlistedIds] = useState<Set<string>>(new Set(initialShortlistedIds));
  const [interestedIds, setInterestedIds] = useState<Set<string>>(new Set());
  const [actionLoading, setActionLoading] = useState<Record<string, boolean>>({});

  // Filters
  const [search, setSearch] = useState("");
  const [stateFilter, setStateFilter] = useState("all");
  const [ageRange, setAgeRange] = useState("any");
  const [dietFilter, setDietFilter] = useState("any");

  const fetchProfiles = useCallback(async (p: number) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(p) });
      if (stateFilter && stateFilter !== "all") params.set("state", stateFilter);
      if (ageRange && ageRange !== "any") {
        const [min, max] = ageRange.split("-");
        if (min) params.set("minAge", min);
        if (max) params.set("maxAge", max);
      }
      if (dietFilter && dietFilter !== "any") params.set("diet", dietFilter);

      const res = await fetch(`/api/matches?${params}`);
      if (!res.ok) throw new Error("Failed to load profiles");
      const data = await res.json();
      setProfiles(data.profiles ?? []);
      setHasMore(data.hasMore ?? false);
    } catch {
      toast({ title: "Failed to load matches", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }, [stateFilter, ageRange, dietFilter, toast]);

  useEffect(() => {
    setPage(1);
    fetchProfiles(1);
  }, [stateFilter, ageRange, dietFilter, fetchProfiles]);

  useEffect(() => {
    fetchProfiles(page);
  }, [page, fetchProfiles]);

  const filteredProfiles = search.trim()
    ? profiles.filter((p) =>
        p.displayName.toLowerCase().includes(search.toLowerCase()) ||
        (p.currentCity ?? "").toLowerCase().includes(search.toLowerCase()) ||
        (p.occupation ?? "").toLowerCase().includes(search.toLowerCase())
      )
    : profiles;

  async function toggleShortlist(profileId: string) {
    const isShortlisted = shortlistedIds.has(profileId);
    setActionLoading((prev) => ({ ...prev, [`s-${profileId}`]: true }));
    try {
      const res = await fetch(`/api/shortlist/${profileId}`, {
        method: isShortlisted ? "DELETE" : "POST",
        headers: { "Content-Type": "application/json" },
        body: isShortlisted ? undefined : JSON.stringify({}),
      });
      if (!res.ok) throw new Error("Failed");
      setShortlistedIds((prev) => {
        const next = new Set(prev);
        if (isShortlisted) next.delete(profileId);
        else next.add(profileId);
        return next;
      });
      toast({ title: isShortlisted ? "Removed from shortlist" : "Added to shortlist" });
    } catch {
      toast({ title: "Action failed", variant: "destructive" });
    } finally {
      setActionLoading((prev) => ({ ...prev, [`s-${profileId}`]: false }));
    }
  }

  async function expressInterest(profileId: string) {
    if (interestedIds.has(profileId)) return;
    setActionLoading((prev) => ({ ...prev, [`i-${profileId}`]: true }));
    try {
      const res = await fetch(`/api/interests/${profileId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      if (!res.ok) throw new Error("Failed");
      setInterestedIds((prev) => new Set([...prev, profileId]));
      toast({ title: "Interest expressed", description: "They'll be notified of your interest." });
    } catch {
      toast({ title: "Action failed", variant: "destructive" });
    } finally {
      setActionLoading((prev) => ({ ...prev, [`i-${profileId}`]: false }));
    }
  }

  return (
    <div className="max-w-5xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Find Matches</h1>
          <p className="text-muted-foreground text-sm mt-1">
            {hasProfile
              ? "Personalised matches based on your profile and preferences."
              : "Create and publish your profile to get personalised matches."}
          </p>
        </div>
      </div>

      {!hasProfile && (
        <Card className="border-brand-200 bg-brand-50">
          <CardContent className="p-4 flex items-center justify-between gap-4">
            <p className="text-sm text-brand-800">Create and publish your profile to unlock personalised matches.</p>
            <Button variant="brand" size="sm" asChild>
              <Link href="/dashboard/profile/create">Create Profile</Link>
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Filters */}
      <div className="flex gap-3 flex-wrap items-center">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            className="pl-9"
            placeholder="Search by name, occupation…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Select value={stateFilter} onValueChange={setStateFilter}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="All states" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All states</SelectItem>
            {INDIAN_STATES.map((s) => (
              <SelectItem key={s} value={s}>{s}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={ageRange} onValueChange={setAgeRange}>
          <SelectTrigger className="w-32">
            <SelectValue placeholder="Age" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="any">Any age</SelectItem>
            <SelectItem value="20-25">20–25</SelectItem>
            <SelectItem value="25-30">25–30</SelectItem>
            <SelectItem value="30-35">30–35</SelectItem>
            <SelectItem value="35-40">35–40</SelectItem>
            <SelectItem value="40-50">40–50</SelectItem>
          </SelectContent>
        </Select>
        <Select value={dietFilter} onValueChange={setDietFilter}>
          <SelectTrigger className="w-32">
            <SelectValue placeholder="Diet" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="any">Any diet</SelectItem>
            <SelectItem value="VEG">Vegetarian</SelectItem>
            <SelectItem value="NON_VEG">Non-Veg</SelectItem>
            <SelectItem value="JAIN">Jain</SelectItem>
            <SelectItem value="VEGAN">Vegan</SelectItem>
          </SelectContent>
        </Select>
        {(stateFilter !== "all" || ageRange !== "any" || dietFilter !== "any") && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => { setStateFilter("all"); setAgeRange("any"); setDietFilter("any"); setSearch(""); }}
          >
            <Filter className="h-4 w-4 mr-1" /> Clear
          </Button>
        )}
      </div>

      {/* Results */}
      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : filteredProfiles.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <User className="h-12 w-12 mx-auto mb-3 opacity-30" />
          <p className="font-medium">No profiles found</p>
          <p className="text-sm">Try adjusting your filters or check back later.</p>
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredProfiles.map((profile) => (
              <MatchCard
                key={profile.id}
                profile={profile}
                isShortlisted={shortlistedIds.has(profile.id)}
                isInterested={interestedIds.has(profile.id)}
                shortlistLoading={!!actionLoading[`s-${profile.id}`]}
                interestLoading={!!actionLoading[`i-${profile.id}`]}
                onShortlist={() => toggleShortlist(profile.id)}
                onInterest={() => expressInterest(profile.id)}
              />
            ))}
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-center gap-3 pt-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="text-sm text-muted-foreground">Page {page}</span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage((p) => p + 1)}
              disabled={!hasMore}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </>
      )}
    </div>
  );
}

function MatchCard({
  profile,
  isShortlisted,
  isInterested,
  shortlistLoading,
  interestLoading,
  onShortlist,
  onInterest,
}: {
  profile: ProfileResult;
  isShortlisted: boolean;
  isInterested: boolean;
  shortlistLoading: boolean;
  interestLoading: boolean;
  onShortlist: () => void;
  onInterest: () => void;
}) {
  return (
    <div className="rounded-xl border bg-card text-card-foreground shadow-sm transition-shadow hover:shadow-md">
      <div className="relative h-48 bg-gradient-to-br from-brand-50 to-brand-100 flex items-center justify-center rounded-t-xl overflow-hidden">
        {profile.primaryPhoto ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={profile.primaryPhoto} alt="" className="w-full h-full object-cover" />
        ) : (
          <User className="h-20 w-20 text-brand-200" />
        )}
        {profile.matchScore && profile.matchScore > 0 && (
          <div className="absolute top-3 right-3">
            <Badge variant="brand" className="text-xs">{profile.matchScore}% match</Badge>
          </div>
        )}
      </div>
      <div className="p-4 space-y-3">
        <div>
          <div className="flex items-center justify-between">
            <h3 className="font-semibold">{profile.displayName}</h3>
            <span className="text-sm text-muted-foreground">{profile.age} yrs</span>
          </div>
          <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
            <MapPin className="h-3 w-3" />
            {profile.currentCity ?? profile.currentState ?? "India"}
          </div>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {profile.highestEducation && (
            <span className="flex items-center gap-1 text-xs text-muted-foreground">
              <GraduationCap className="h-3 w-3" />
              {profile.highestEducation}
            </span>
          )}
          {profile.occupation && (
            <span className="flex items-center gap-1 text-xs text-muted-foreground">
              <Briefcase className="h-3 w-3" />
              {profile.occupation}
            </span>
          )}
        </div>
        <div className="flex gap-2">
          <Button size="sm" variant="brand" className="flex-1" asChild>
            <Link href={`/dashboard/matches/${profile.id}`}>View Profile</Link>
          </Button>
          <Button
            size="sm"
            variant={isShortlisted ? "default" : "outline"}
            onClick={onShortlist}
            disabled={shortlistLoading}
            title={isShortlisted ? "Remove from shortlist" : "Add to shortlist"}
          >
            {shortlistLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : isShortlisted ? (
              <BookmarkCheck className="h-4 w-4" />
            ) : (
              <BookmarkPlus className="h-4 w-4" />
            )}
          </Button>
          <Button
            size="sm"
            variant={isInterested ? "default" : "outline"}
            onClick={onInterest}
            disabled={interestLoading || isInterested}
            title={isInterested ? "Interest expressed" : "Express interest"}
          >
            {interestLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Heart className={`h-4 w-4 ${isInterested ? "fill-current" : ""}`} />
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
