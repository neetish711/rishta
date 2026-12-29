import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ChevronLeft, User, Shield, FileText, Activity, Heart } from "lucide-react";
import { formatDate, formatRelativeTime } from "@/lib/utils";
import { AdminUserActions } from "@/components/admin/user-actions";

export const metadata = { title: "User Detail — Admin" };

type RouteContext = { params: Promise<{ userId: string }> };

export default async function AdminUserDetailPage({ params }: RouteContext) {
  const session = await auth();
  if (!session) redirect("/login");

  const isAdmin = await db.userRole.findFirst({
    where: { userId: session.user.id, role: "PLATFORM_ADMIN", isActive: true },
  });
  if (!isAdmin) redirect("/dashboard");

  const { userId } = await params;

  const user = await db.user.findUnique({
    where: { id: userId },
    include: {
      roles: { select: { role: true, grantedAt: true, isActive: true } },
      ownedProfiles: {
        select: {
          id: true,
          displayName: true,
          status: true,
          gender: true,
          currentCity: true,
          currentState: true,
          createdAt: true,
          publishedAt: true,
        },
      },
      matchmakerProfile: {
        select: { id: true, displayName: true, status: true, isVerified: true },
      },
      subscriptions: {
        include: { plan: { select: { name: true, type: true } } },
        orderBy: { createdAt: "desc" },
        take: 5,
      },
    },
  });

  if (!user) notFound();

  // Audit logs for this user
  const auditLogs = await db.auditLog.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: 20,
  });

  // Reports filed by or against this user
  const [reportsFiled, reportsAgainst] = await Promise.all([
    db.report.count({ where: { reportedBy: userId } }),
    db.report.count({ where: { targetUserId: userId } }),
  ]);

  const userStatus = user.isSuspended
    ? "SUSPENDED"
    : user.isActive
    ? "ACTIVE"
    : "INACTIVE";

  return (
    <div className="max-w-4xl space-y-5">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/dashboard/admin/users">
            <ChevronLeft className="h-4 w-4 mr-1" />Users
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold">{user.name ?? user.email}</h1>
          <p className="text-muted-foreground text-sm">{user.email}</p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {/* Account Overview */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <User className="h-4 w-4" /> Account Overview
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <Row label="User ID" value={user.id} mono />
            <Row label="Email" value={user.email} />
            <Row
              label="Email verified"
              value={
                user.emailVerified
                  ? formatDate(user.emailVerified)
                  : "Not verified"
              }
              variant={user.emailVerified ? "success" : "warning"}
            />
            <Row label="Phone" value={user.phone ?? "—"} />
            <Row
              label="Status"
              value={userStatus}
              variant={
                userStatus === "ACTIVE"
                  ? "success"
                  : userStatus === "SUSPENDED"
                  ? "danger"
                  : "default"
              }
            />
            <Row label="Registered" value={formatDate(user.createdAt)} />
            <Row
              label="Last login"
              value={
                user.lastLoginAt
                  ? formatRelativeTime(new Date(user.lastLoginAt))
                  : "Never"
              }
            />
            {user.isSuspended && user.suspendReason && (
              <Row label="Suspend reason" value={user.suspendReason} variant="danger" />
            )}
            <Separator />
            <div className="pt-1">
              <AdminUserActions userId={user.id} currentStatus={userStatus} />
            </div>
          </CardContent>
        </Card>

        {/* Roles & Reports */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <Shield className="h-4 w-4" /> Roles &amp; Moderation
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div>
              <p className="text-muted-foreground mb-1.5 text-xs">Platform Roles</p>
              <div className="flex gap-1 flex-wrap">
                {user.roles.length === 0 ? (
                  <span className="text-muted-foreground">No roles assigned</span>
                ) : (
                  user.roles.map((r) => (
                    <Badge
                      key={r.role}
                      variant={r.isActive ? "brand" : "default"}
                      className="text-xs"
                    >
                      {r.role.toLowerCase().replace(/_/g, " ")}
                    </Badge>
                  ))
                )}
              </div>
            </div>
            <Separator />
            <Row label="Reports filed by user" value={String(reportsFiled)} />
            <Row
              label="Reports against user"
              value={String(reportsAgainst)}
              variant={reportsAgainst > 0 ? "warning" : "default"}
            />
            {reportsAgainst > 0 && (
              <Button size="sm" variant="outline" asChild className="w-full mt-2">
                <Link href={`/dashboard/admin/reports?targetUserId=${userId}`}>
                  View Reports
                </Link>
              </Button>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Matrimonial Profiles */}
      {user.ownedProfiles.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <FileText className="h-4 w-4" /> Matrimonial Profiles
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {user.ownedProfiles.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between p-3 rounded-lg border"
                >
                  <div>
                    <p className="font-medium text-sm">{p.displayName}</p>
                    <p className="text-xs text-muted-foreground">
                      {p.gender} · {p.currentCity}{p.currentState ? `, ${p.currentState}` : ""}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Created {formatDate(p.createdAt)}
                      {p.publishedAt ? ` · Published ${formatDate(p.publishedAt)}` : ""}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge
                      variant={p.status === "ACTIVE" ? "success" : "default"}
                      className="text-xs"
                    >
                      {p.status.toLowerCase()}
                    </Badge>
                    <Button size="sm" variant="outline" asChild>
                      <Link href={`/dashboard/admin/profiles/${p.id}`}>View</Link>
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Matchmaker Profile */}
      {user.matchmakerProfile && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <Heart className="h-4 w-4" /> Matchmaker Profile
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm space-y-2">
            <Row label="Display name" value={user.matchmakerProfile.displayName} />
            <Row label="Status" value={user.matchmakerProfile.status.replace(/_/g, " ")} />
            <Row label="Verified" value={user.matchmakerProfile.isVerified ? "Yes" : "No"} variant={user.matchmakerProfile.isVerified ? "success" : "default"} />
            <Button size="sm" variant="outline" asChild>
              <Link href={`/dashboard/admin/matchmakers?id=${user.matchmakerProfile.id}`}>
                Review Matchmaker Profile
              </Link>
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Subscriptions */}
      {user.subscriptions.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold">Subscription History</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {user.subscriptions.map((sub) => (
                <div
                  key={sub.id}
                  className="flex items-center justify-between p-2 rounded border text-sm"
                >
                  <div>
                    <p className="font-medium">{sub.plan.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {sub.startDate ? formatDate(sub.startDate) : "—"}
                      {" → "}
                      {sub.endDate ? formatDate(sub.endDate) : "—"}
                    </p>
                  </div>
                  <Badge
                    variant={sub.status === "ACTIVE" ? "success" : "default"}
                    className="text-xs"
                  >
                    {sub.status.toLowerCase()}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Audit Log */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <Activity className="h-4 w-4" /> Audit History (last 20)
          </CardTitle>
        </CardHeader>
        <CardContent>
          {auditLogs.length === 0 ? (
            <p className="text-sm text-muted-foreground">No audit events for this user.</p>
          ) : (
            <div className="space-y-1">
              {auditLogs.map((log) => (
                <div
                  key={log.id}
                  className="flex items-start gap-3 py-1.5 border-b last:border-0 text-xs"
                >
                  <span className="text-muted-foreground w-24 flex-shrink-0">
                    {formatRelativeTime(new Date(log.createdAt))}
                  </span>
                  <span className="font-mono text-brand-700 w-48 flex-shrink-0 truncate">
                    {log.action}
                  </span>
                  <span className="text-muted-foreground">
                    {log.entityType} {log.entityId.slice(0, 8)}…
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function Row({
  label,
  value,
  mono,
  variant = "default",
}: {
  label: string;
  value: string;
  mono?: boolean;
  variant?: "default" | "success" | "danger" | "warning";
}) {
  const colorMap = {
    default: "",
    success: "text-green-600",
    danger: "text-red-600",
    warning: "text-amber-600",
  };
  return (
    <div className="flex items-start justify-between gap-4 py-0.5">
      <span className="text-muted-foreground flex-shrink-0">{label}</span>
      <span
        className={`text-right break-all ${colorMap[variant]} ${mono ? "font-mono text-xs" : ""}`}
      >
        {value}
      </span>
    </div>
  );
}
