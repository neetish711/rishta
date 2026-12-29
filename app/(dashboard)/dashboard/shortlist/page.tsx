import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { calculateAge, formatHeight } from "@/lib/utils";
import { BookmarkCheck, User, MapPin, GraduationCap, Briefcase, Trash2 } from "lucide-react";
import { RemoveShortlistButton } from "@/components/profile/remove-shortlist-button";

export default async function ShortlistPage() {
  const session = await auth();
  if (!session) redirect("/login");

  const items = await db.shortlist.findMany({
    where: { userId: session.user.id },
    include: {
      profile: {
        select: {
          id: true,
          displayName: true,
          dateOfBirth: true,
          gender: true,
          currentCity: true,
          currentState: true,
          highestEducation: true,
          occupation: true,
          heightCm: true,
          status: true,
          photos: { where: { isPrimary: true }, take: 1, select: { url: true } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  const active = items.filter((i) => i.profile.status === "ACTIVE");

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Shortlist</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Profiles you&apos;ve saved for later review.
        </p>
      </div>

      {active.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <BookmarkCheck className="h-12 w-12 mx-auto mb-3 opacity-30" />
          <p className="font-medium">Your shortlist is empty</p>
          <p className="text-sm mb-4">Browse matches and click the bookmark icon to save profiles here.</p>
          <Button variant="brand" asChild>
            <Link href="/dashboard/matches">Browse Matches</Link>
          </Button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {active.map(({ profile, id, createdAt, note }) => {
            const age = calculateAge(profile.dateOfBirth);
            return (
              <Card key={id} className="overflow-hidden">
                <div className="relative h-40 bg-gradient-to-br from-brand-50 to-brand-100 flex items-center justify-center">
                  {profile.photos[0] ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={profile.photos[0].url} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <User className="h-16 w-16 text-brand-200" />
                  )}
                </div>
                <CardContent className="p-4 space-y-3">
                  <div>
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold text-sm">{profile.displayName}</h3>
                      <span className="text-xs text-muted-foreground">{age} yrs</span>
                    </div>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground mt-0.5">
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
                  {note && <p className="text-xs text-muted-foreground italic truncate">Note: {note}</p>}
                  <div className="flex gap-2">
                    <Button size="sm" variant="brand" className="flex-1" asChild>
                      <Link href={`/dashboard/matches/${profile.id}`}>View</Link>
                    </Button>
                    <RemoveShortlistButton profileId={profile.id} />
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
