import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { calculateAge, formatRelativeTime } from "@/lib/utils";
import { Users } from "lucide-react";

export default async function MatchmakerClientsPage() {
  const session = await auth();
  if (!session) return null;

  const hasRole = await db.userRole.findFirst({
    where: { userId: session.user.id, role: "MATCHMAKER", isActive: true },
  });
  if (!hasRole) redirect("/dashboard");

  const clients = await db.profileManager.findMany({
    where: { managerId: session.user.id, isActive: true },
    include: {
      profile: {
        select: {
          id: true,
          displayName: true,
          dateOfBirth: true,
          gender: true,
          status: true,
          currentCity: true,
          currentState: true,
          highestEducation: true,
          occupation: true,
          consentGiven: true,
          updatedAt: true,
        },
      },
      permissions: { where: { isActive: true }, select: { permission: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">My Clients</h1>
        <p className="text-muted-foreground text-sm mt-1">
          {clients.length} client profile{clients.length !== 1 ? "s" : ""} under your management.
        </p>
      </div>

      {clients.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <Users className="h-12 w-12 mx-auto mb-3 opacity-30" />
          <p className="font-medium">No clients yet</p>
          <p className="text-sm mt-1">
            Clients can invite you to manage their profile. Share your matchmaker profile link with them.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {clients.map(({ profile, permissions }) => {
            const age = calculateAge(profile.dateOfBirth);
            const perms = permissions.map((p) => p.permission);
            return (
              <Card key={profile.id}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold">{profile.displayName}</span>
                        <span className="text-sm text-muted-foreground">{age} yrs · {profile.gender}</span>
                        <Badge
                          variant={profile.status === "ACTIVE" ? "success" : "warning"}
                          className="text-xs"
                        >
                          {profile.status}
                        </Badge>
                        {!profile.consentGiven && (
                          <Badge variant="info" className="text-xs">No consent</Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">
                        {profile.currentCity ?? profile.currentState ?? "India"}
                        {profile.highestEducation && ` · ${profile.highestEducation}`}
                        {profile.occupation && ` · ${profile.occupation}`}
                      </p>
                      <div className="flex gap-1.5 mt-2 flex-wrap">
                        {perms.map((p) => (
                          <Badge key={p} variant="default" className="text-xs font-normal">
                            {p.replace(/_/g, " ")}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <span className="text-xs text-muted-foreground">
                        Updated {formatRelativeTime(new Date(profile.updatedAt))}
                      </span>
                      <Button size="sm" variant="brand" asChild>
                        <Link href={`/dashboard/matchmaker/clients/${profile.id}`}>Manage</Link>
                      </Button>
                    </div>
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
