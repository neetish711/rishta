import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users, Star, ArrowRight, Clock, CheckCircle2 } from "lucide-react";
import { formatRelativeTime } from "@/lib/utils";

export default async function MatchmakerHubPage() {
  const session = await auth();
  if (!session) return null;

  // Verify matchmaker role
  const hasRole = await db.userRole.findFirst({
    where: { userId: session.user.id, role: "MATCHMAKER", isActive: true },
  });
  if (!hasRole) redirect("/dashboard");

  const matchmakerProfile = await db.matchmakerProfile.findFirst({
    where: { userId: session.user.id },
  });

  // Clients (profiles this matchmaker manages)
  const managedProfiles = await db.profileManager.findMany({
    where: { managerId: session.user.id, isActive: true },
    include: {
      profile: {
        select: {
          id: true,
          displayName: true,
          status: true,
          gender: true,
          currentCity: true,
          currentState: true,
          updatedAt: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
    take: 10,
  });

  // Pending collaboration requests (find via MatchmakerProfile)
  const myMatchmakerProfile = matchmakerProfile;
  const pendingCollabs = myMatchmakerProfile
    ? await db.collaborationRequest.findMany({
        where: { receiverId: myMatchmakerProfile.id, status: "REQUESTED" },
        include: {
          requester: { select: { id: true, displayName: true, user: { select: { name: true } } } },
        },
        take: 5,
      })
    : [];

  const stats = {
    clients: managedProfiles.length,
    activeClients: managedProfiles.filter((m) => m.profile.status === "ACTIVE").length,
    pendingCollabs: pendingCollabs.length,
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Matchmaker Hub</h1>
          <p className="text-muted-foreground text-sm mt-1">Manage your clients and collaborations.</p>
        </div>
        {!matchmakerProfile?.isVerified && (
          <Badge variant="warning" className="text-xs">Profile not verified</Badge>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <Users className="h-8 w-8 text-brand-500" />
            <div>
              <p className="text-2xl font-bold">{stats.clients}</p>
              <p className="text-xs text-muted-foreground">Total Clients</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <CheckCircle2 className="h-8 w-8 text-green-500" />
            <div>
              <p className="text-2xl font-bold">{stats.activeClients}</p>
              <p className="text-xs text-muted-foreground">Active Clients</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <Clock className="h-8 w-8 text-yellow-500" />
            <div>
              <p className="text-2xl font-bold">{stats.pendingCollabs}</p>
              <p className="text-xs text-muted-foreground">Pending Requests</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Matchmaker Profile Status */}
      {matchmakerProfile && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Star className="h-4 w-4 text-saffron-500" />
              Your Matchmaker Profile
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
              <div>
                <p className="text-xs text-muted-foreground">Experience</p>
                <p className="font-medium">{matchmakerProfile.experience ?? "Not set"}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Specialisations</p>
                <p className="font-medium">{matchmakerProfile.specializations ?? "Not set"}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Verification</p>
                <Badge variant={matchmakerProfile.isVerified ? "success" : "warning"} className="text-xs">
                  {matchmakerProfile.isVerified ? "Verified" : "Pending"}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Client List */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base">Recent Clients</CardTitle>
          <Button variant="ghost" size="sm" asChild>
            <Link href="/dashboard/matchmaker/clients">
              View all <ArrowRight className="h-3 w-3 ml-1" />
            </Link>
          </Button>
        </CardHeader>
        <CardContent>
          {managedProfiles.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Users className="h-10 w-10 mx-auto mb-2 opacity-30" />
              <p className="text-sm">No clients yet. Clients can invite you to manage their profiles.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {managedProfiles.slice(0, 5).map(({ profile }) => (
                <div key={profile.id} className="flex items-center justify-between py-2 border-b last:border-0">
                  <div>
                    <p className="font-medium text-sm">{profile.displayName}</p>
                    <p className="text-xs text-muted-foreground">
                      {profile.currentCity ?? profile.currentState ?? "India"}
                      {" · "}Updated {formatRelativeTime(new Date(profile.updatedAt))}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge
                      variant={profile.status === "ACTIVE" ? "success" : "warning"}
                      className="text-xs"
                    >
                      {profile.status}
                    </Badge>
                    <Button variant="ghost" size="sm" asChild>
                      <Link href={`/dashboard/matchmaker/clients/${profile.id}`}>View</Link>
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Collaboration Requests */}
      {pendingCollabs.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Pending Collaboration Requests</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {pendingCollabs.map((collab) => (
              <div key={collab.id} className="flex items-center justify-between py-2 border-b last:border-0">
                <div>
                  <p className="text-sm font-medium">{collab.requester.user.name ?? collab.requester.displayName} wants to collaborate</p>
                  <p className="text-xs text-muted-foreground">{formatRelativeTime(new Date(collab.createdAt))}</p>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="brand">Accept</Button>
                  <Button size="sm" variant="outline">Decline</Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
