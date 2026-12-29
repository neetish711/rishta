import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ChevronLeft, Users, CheckCircle2, MapPin, Globe, Shield } from "lucide-react";
import { JoinCommunityButton } from "@/components/community/join-community-button";

type Props = { params: Promise<{ communityId: string }> };

export default async function CommunityDetailPage({ params }: Props) {
  const session = await auth();
  if (!session) redirect("/login");

  const { communityId } = await params;

  const community = await db.community.findUnique({
    where: { id: communityId, isActive: true },
    include: {
      _count: { select: { memberships: { where: { status: "APPROVED" } } } },
    },
  });

  if (!community) notFound();

  const myMembership = await db.communityMembership.findUnique({
    where: { communityId_userId: { communityId, userId: session.user.id } },
  });

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/dashboard/community"><ChevronLeft className="h-4 w-4 mr-1" />Communities</Link>
        </Button>
      </div>

      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-2xl font-bold">{community.name}</h1>
            {community.isVerified && (
              <Badge variant="brand" className="text-xs">
                <CheckCircle2 className="h-3 w-3 mr-1" />Verified
              </Badge>
            )}
          </div>
          <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
            <span className="flex items-center gap-1">
              <Users className="h-4 w-4" />
              {community._count.memberships} members
            </span>
            {community.region && (
              <span className="flex items-center gap-1">
                <MapPin className="h-4 w-4" />
                {community.region}
              </span>
            )}
            {community.website && (
              <a href={community.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 hover:underline">
                <Globe className="h-4 w-4" />
                Website
              </a>
            )}
          </div>
        </div>
        <JoinCommunityButton
          communityId={communityId}
          currentStatus={myMembership?.status ?? null}
          membershipType={community.membershipType}
        />
      </div>

      {community.description && (
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground whitespace-pre-line">{community.description}</p>
          </CardContent>
        </Card>
      )}

      {community.rules && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-sm">
              <Shield className="h-4 w-4" /> Community Rules
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <p className="text-sm text-muted-foreground whitespace-pre-line">{community.rules}</p>
          </CardContent>
        </Card>
      )}

      {myMembership?.status === "PENDING" && (
        <Card className="border-yellow-200 bg-yellow-50/50">
          <CardContent className="p-4">
            <p className="text-sm text-yellow-800">
              Your membership request is pending review by community administrators.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
