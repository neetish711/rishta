import { db } from "@/lib/db";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Star, MapPin, CheckCircle2, Users, ChevronRight, Briefcase } from "lucide-react";

export const metadata = { title: "Find Matchmakers — Rishta" };

export default async function MatchmakersPage() {
  const session = await auth();
  if (!session) redirect("/login");

  const matchmakers = await db.matchmakerProfile.findMany({
    where: { status: "ACTIVE" },
    orderBy: [{ isVerified: "desc" }, { averageRating: "desc" }, { totalCompletedRequests: "desc" }],
    take: 24,
    include: {
      serviceAreasList: { select: { state: true, city: true }, take: 3 },
      services: { where: { isActive: true }, select: { id: true, title: true, priceInr: true }, take: 3 },
      kycDocuments: { where: { status: "APPROVED" }, select: { type: true } },
    },
  });

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Find a Matchmaker</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Connect with verified professional matchmakers in your region.
        </p>
      </div>

      {matchmakers.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <Briefcase className="h-12 w-12 mx-auto mb-3 opacity-30" />
          <p className="font-medium">No matchmakers available yet</p>
          <p className="text-sm">Check back soon as professional matchmakers join the platform.</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {matchmakers.map((m) => (
            <MatchmakerCard key={m.id} matchmaker={m} />
          ))}
        </div>
      )}
    </div>
  );
}

function MatchmakerCard({ matchmaker }: {
  matchmaker: {
    id: string;
    displayName: string;
    businessName: string | null;
    bio: string | null;
    photoUrl: string | null;
    isVerified: boolean;
    averageRating: number | null;
    totalReviews: number;
    totalCompletedRequests: number;
    serviceStartingPriceInr: number | null;
    languages: string | null;
    serviceAreasList: { state: string | null; city: string | null }[];
    services: { id: string; title: string; priceInr: number }[];
    kycDocuments: { type: string }[];
  };
}) {
  const locationParts = matchmaker.serviceAreasList
    .flatMap((a) => [a.city, a.state].filter(Boolean))
    .filter((v, i, arr) => arr.indexOf(v) === i)
    .slice(0, 3);

  const minPrice = matchmaker.services.length > 0
    ? Math.min(...matchmaker.services.map((s) => s.priceInr))
    : matchmaker.serviceStartingPriceInr;

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-4 space-y-3">
        <div className="flex items-start gap-3">
          <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center shrink-0 text-lg font-semibold">
            {matchmaker.photoUrl ? (
              <img src={matchmaker.photoUrl} alt={matchmaker.displayName} className="h-12 w-12 rounded-full object-cover" />
            ) : (
              <span>{matchmaker.displayName.charAt(0).toUpperCase()}</span>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <h3 className="font-semibold leading-tight truncate">{matchmaker.displayName}</h3>
              {matchmaker.isVerified && (
                <CheckCircle2 className="h-3.5 w-3.5 text-brand-500 shrink-0" />
              )}
              {matchmaker.kycDocuments.length > 0 && (
                <Badge variant="success" className="text-xs">KYC Verified</Badge>
              )}
            </div>
            {matchmaker.businessName && (
              <p className="text-xs text-muted-foreground truncate">{matchmaker.businessName}</p>
            )}
            <div className="flex items-center gap-3 mt-1">
              {matchmaker.averageRating && (
                <span className="flex items-center gap-0.5 text-xs">
                  <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                  <span className="font-medium">{matchmaker.averageRating.toFixed(1)}</span>
                  <span className="text-muted-foreground">({matchmaker.totalReviews})</span>
                </span>
              )}
              {matchmaker.totalCompletedRequests > 0 && (
                <span className="flex items-center gap-0.5 text-xs text-muted-foreground">
                  <Users className="h-3 w-3" />
                  {matchmaker.totalCompletedRequests} completed
                </span>
              )}
            </div>
          </div>
        </div>

        {matchmaker.bio && (
          <p className="text-xs text-muted-foreground line-clamp-2">{matchmaker.bio}</p>
        )}

        {locationParts.length > 0 && (
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <MapPin className="h-3 w-3 shrink-0" />
            {locationParts.join(" · ")}
          </div>
        )}

        {matchmaker.services.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {matchmaker.services.slice(0, 2).map((s) => (
              <Badge key={s.id} variant="outline" className="text-xs">
                {s.title} · ₹{(s.priceInr / 100).toLocaleString("en-IN")}
              </Badge>
            ))}
          </div>
        )}

        <div className="flex items-center justify-between pt-1">
          {minPrice ? (
            <p className="text-xs text-muted-foreground">
              Starting from <span className="font-semibold text-foreground">₹{(minPrice / 100).toLocaleString("en-IN")}</span>
            </p>
          ) : <span />}
          <Button variant="ghost" size="sm" className="h-7 text-xs gap-1" asChild>
            <Link href={`/dashboard/matchmakers/${matchmaker.id}`}>
              View Profile <ChevronRight className="h-3 w-3" />
            </Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
