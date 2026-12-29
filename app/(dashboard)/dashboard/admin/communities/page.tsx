import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ChevronLeft, Building2, Users, CheckCircle2, Clock } from "lucide-react";
import { formatDate } from "@/lib/utils";
import { CommunityAdminActions } from "@/components/admin/community-actions";

export const metadata = { title: "Community Administration — Admin" };

export default async function AdminCommunitiesPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const session = await auth();
  if (!session) redirect("/login");

  const isAdmin = await db.userRole.findFirst({
    where: { userId: session.user.id, role: "PLATFORM_ADMIN", isActive: true },
  });
  if (!isAdmin) redirect("/dashboard");

  const sp = await searchParams;
  const tab = sp.tab ?? "communities";

  const [communities, pendingMemberships] = await Promise.all([
    db.community.findMany({
      include: {
        _count: {
          select: {
            memberships: { where: { status: "APPROVED" } },
            profiles: true,
          },
        },
        admins: {
          include: { user: { select: { name: true, email: true } } },
          take: 3,
        },
      },
      orderBy: { createdAt: "desc" },
    }),
    db.communityMembership.findMany({
      where: { status: "PENDING" },
      include: {
        community: { select: { id: true, name: true } },
        user: { select: { id: true, name: true, email: true } },
      },
      orderBy: { appliedAt: "desc" },
    }),
  ]);

  return (
    <div className="max-w-5xl space-y-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" asChild>
            <Link href="/dashboard/admin">
              <ChevronLeft className="h-4 w-4 mr-1" />Admin
            </Link>
          </Button>
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <Building2 className="h-6 w-6 text-blue-500" /> Community Administration
            </h1>
            <p className="text-muted-foreground text-sm">
              {communities.length} communities · {pendingMemberships.length} pending memberships
            </p>
          </div>
        </div>
        <Button variant="brand" size="sm" asChild>
          <Link href="/dashboard/admin/communities/new">Create Community</Link>
        </Button>
      </div>

      {/* Tabs */}
      <div className="flex gap-2">
        {[
          { key: "communities", label: "Communities", count: communities.length },
          { key: "memberships", label: "Pending Memberships", count: pendingMemberships.length },
        ].map((t) => (
          <Link key={t.key} href={`?tab=${t.key}`}>
            <Button
              variant={tab === t.key ? "brand" : "outline"}
              size="sm"
              className="gap-1 text-xs"
            >
              {t.label}
              {t.count > 0 && (
                <Badge variant="default" className="ml-1 h-4 min-w-4 text-xs rounded-full px-1">
                  {t.count}
                </Badge>
              )}
            </Button>
          </Link>
        ))}
      </div>

      {tab === "communities" && (
        <div className="space-y-3">
          {communities.length === 0 ? (
            <div className="text-center py-16 text-muted-foreground">
              <Building2 className="h-12 w-12 mx-auto mb-3 opacity-30" />
              <p>No communities yet.</p>
            </div>
          ) : (
            communities.map((c) => (
              <Card key={c.id}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-1 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold">{c.name}</span>
                        <Badge variant={c.isActive ? "success" : "default"} className="text-xs">
                          {c.isActive ? "Active" : "Inactive"}
                        </Badge>
                        {c.isVerified && (
                          <Badge variant="brand" className="text-xs">
                            <CheckCircle2 className="h-3 w-3 mr-1" />Verified
                          </Badge>
                        )}
                        <Badge variant="default" className="text-xs">
                          {c.membershipType}
                        </Badge>
                      </div>
                      {c.description && (
                        <p className="text-xs text-muted-foreground line-clamp-1">{c.description}</p>
                      )}
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Users className="h-3 w-3" />
                          {c._count.memberships} members · {c._count.profiles} profiles
                        </span>
                        {c.region && <span>{c.region}</span>}
                        <span>Created {formatDate(c.createdAt)}</span>
                      </div>
                      {c.admins.length > 0 && (
                        <div className="text-xs text-muted-foreground">
                          Admins: {c.admins.map((a) => a.user.name ?? a.user.email).join(", ")}
                        </div>
                      )}
                    </div>
                    <CommunityAdminActions
                      communityId={c.id}
                      isActive={c.isActive}
                      isVerified={c.isVerified}
                    />
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      )}

      {tab === "memberships" && (
        <div className="space-y-3">
          {pendingMemberships.length === 0 ? (
            <div className="text-center py-16 text-muted-foreground">
              <Clock className="h-12 w-12 mx-auto mb-3 opacity-30" />
              <p>No pending memberships.</p>
            </div>
          ) : (
            pendingMemberships.map((m) => (
              <Card key={m.id}>
                <CardContent className="p-4 flex items-center justify-between gap-4">
                  <div className="space-y-0.5">
                    <p className="font-medium text-sm">
                      {m.user.name ?? m.user.email}
                    </p>
                    <p className="text-xs text-muted-foreground">{m.user.email}</p>
                    <p className="text-xs text-muted-foreground">
                      Applying to: <span className="font-medium">{m.community.name}</span>
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatDate(m.appliedAt)}
                    </p>
                  </div>
                  <MembershipActions membershipId={m.id} />
                </CardContent>
              </Card>
            ))
          )}
        </div>
      )}
    </div>
  );
}

function MembershipActions({ membershipId }: { membershipId: string }) {
  return (
    <div className="flex gap-2">
      <form action={`/api/admin/communities/memberships/${membershipId}`} method="PATCH">
        <Button size="sm" variant="brand" asChild>
          <Link href={`/dashboard/admin/communities/membership/${membershipId}?action=approve`}>
            Approve
          </Link>
        </Button>
      </form>
      <Button size="sm" variant="outline" asChild>
        <Link href={`/dashboard/admin/communities/membership/${membershipId}?action=reject`}>
          Reject
        </Link>
      </Button>
    </div>
  );
}
