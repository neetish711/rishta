import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Users, MapPin, ChevronRight, CheckCircle2, Plus } from "lucide-react";

export const metadata = { title: "Community — Rishta" };

export default async function CommunityPage() {
  const session = await auth();
  if (!session) redirect("/login");

  const [memberships, communities] = await Promise.all([
    db.communityMembership.findMany({
      where: { userId: session.user.id, status: "APPROVED" },
      include: {
        community: {
          select: {
            id: true,
            name: true,
            description: true,
            region: true,
            isVerified: true,
            _count: { select: { memberships: true } },
          },
        },
      },
    }),
    db.community.findMany({
      where: { isActive: true },
      orderBy: { createdAt: "desc" },
      take: 24,
      include: {
        _count: { select: { memberships: { where: { status: "APPROVED" } } } },
      },
    }),
  ]);

  const memberCommunityIds = new Set(memberships.map((m) => m.communityId));

  return (
    <div className="max-w-4xl space-y-8">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Community</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Connect with families and community members in your region.
          </p>
        </div>
        <Button variant="brand" size="sm" asChild>
          <Link href="/dashboard/community/create"><Plus className="h-4 w-4 mr-1" />New Community</Link>
        </Button>
      </div>

      {/* My communities */}
      {memberships.length > 0 && (
        <section>
          <h2 className="text-lg font-semibold mb-3">My Communities</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {memberships.map((m) => (
              <CommunityCard
                key={m.communityId}
                community={m.community}
                isMember={true}
              />
            ))}
          </div>
        </section>
      )}

      {/* Discover communities */}
      <section>
        <h2 className="text-lg font-semibold mb-3">
          {memberships.length > 0 ? "Discover More" : "Browse Communities"}
        </h2>
        {communities.length === 0 ? (
          <div className="text-center py-16 text-muted-foreground">
            <Users className="h-12 w-12 mx-auto mb-3 opacity-30" />
            <p className="font-medium">No communities yet</p>
            <p className="text-sm">Communities will appear here as they are set up by administrators.</p>
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {communities.map((c) => (
              <CommunityCard
                key={c.id}
                community={c}
                isMember={memberCommunityIds.has(c.id)}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function CommunityCard({
  community,
  isMember,
}: {
  community: {
    id: string;
    name: string;
    description: string | null;
    region: string | null;
    isVerified: boolean;
    _count: { memberships: number };
  };
  isMember: boolean;
}) {
  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-4 space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-1.5">
              <h3 className="font-semibold leading-tight">{community.name}</h3>
              {community.isVerified && (
                <CheckCircle2 className="h-3.5 w-3.5 text-brand-500 flex-shrink-0" />
              )}
            </div>
            {community.region && (
              <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                <MapPin className="h-3 w-3" />
                {community.region}
              </div>
            )}
          </div>
          {isMember && (
            <Badge variant="success" className="text-xs whitespace-nowrap">Member</Badge>
          )}
        </div>
        {community.description && (
          <p className="text-xs text-muted-foreground line-clamp-2">{community.description}</p>
        )}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <Users className="h-3 w-3" />
            {community._count.memberships} member{community._count.memberships !== 1 ? "s" : ""}
          </div>
          <Button variant="ghost" size="sm" className="h-7 text-xs gap-1" asChild>
            <Link href={`/dashboard/community/${community.id}`}>
              View <ChevronRight className="h-3 w-3" />
            </Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
