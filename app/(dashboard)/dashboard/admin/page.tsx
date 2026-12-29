import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Users, Shield, FileText, AlertTriangle, Activity, Award,
  Heart, Building2, TrendingUp, CreditCard, MessageSquare,
  CheckCircle2, XCircle, Clock, Ban, Eye,
} from "lucide-react";
import { formatRelativeTime, formatCurrency } from "@/lib/utils";
import { subDays } from "date-fns";

export const metadata = { title: "Admin Dashboard — Rishta" };

export default async function AdminPage() {
  const session = await auth();
  if (!session) redirect("/login");

  const isAdmin = await db.userRole.findFirst({
    where: { userId: session.user.id, role: "PLATFORM_ADMIN", isActive: true },
  });
  if (!isAdmin) redirect("/dashboard");

  const now = new Date();
  const thirtyDaysAgo = subDays(now, 30);
  const sevenDaysAgo = subDays(now, 7);

  // ── Parallel metric queries ──────────────────────────────────────────────
  const [
    totalUsers,
    activeUsers,
    newUsersThisMonth,
    verifiedUsers,
    suspendedUsers,
    totalProfiles,
    activeProfiles,
    draftProfiles,
    totalMatchmakers,
    pendingMatchmakers,
    activeMatchmakers,
    totalCommunities,
    activeCommunities,
    pendingMemberships,
    totalIntroductions,
    pendingIntroductions,
    activeIntroductions,
    closedIntroductions,
    expiredIntroductions,
    totalActiveSubscriptions,
    totalRevenuePaise,
    pendingReports,
    openReports,
    underReviewReports,
    newUsersLast7,
    newIntrosLast7,
    recentAuditLogs,
    recentReports,
  ] = await Promise.all([
    db.user.count(),
    db.user.count({ where: { isActive: true, isSuspended: false } }),
    db.user.count({ where: { createdAt: { gte: thirtyDaysAgo } } }),
    db.user.count({ where: { emailVerified: { not: null } } }),
    db.user.count({ where: { isSuspended: true } }),
    db.matrimonialProfile.count(),
    db.matrimonialProfile.count({ where: { status: "ACTIVE" } }),
    db.matrimonialProfile.count({ where: { status: "DRAFT" } }),
    db.matchmakerProfile.count(),
    db.matchmakerProfile.count({ where: { status: "PENDING_REVIEW" } }),
    db.matchmakerProfile.count({ where: { status: "ACTIVE" } }),
    db.community.count(),
    db.community.count({ where: { isActive: true } }),
    db.communityMembership.count({ where: { status: "PENDING" } }),
    db.introduction.count(),
    db.introduction.count({ where: { status: "PENDING" } }),
    db.introduction.count({ where: { status: { in: ["BOTH_APPROVED", "CONTACT_SHARED"] } } }),
    db.introduction.count({ where: { status: "CLOSED" } }),
    db.introduction.count({ where: { status: "EXPIRED" } }),
    db.subscription.count({ where: { status: "ACTIVE" } }),
    db.payment.aggregate({ where: { status: "COMPLETED" }, _sum: { amountInr: true } }),
    db.report.count({ where: { status: "OPEN" } }),
    db.report.count({ where: { status: "OPEN" } }),
    db.report.count({ where: { status: "UNDER_REVIEW" } }),
    db.user.count({ where: { createdAt: { gte: sevenDaysAgo } } }),
    db.introduction.count({ where: { createdAt: { gte: sevenDaysAgo } } }),
    db.auditLog.findMany({
      include: { user: { select: { name: true, email: true } } },
      orderBy: { createdAt: "desc" },
      take: 10,
    }),
    db.report.findMany({
      where: { status: { in: ["OPEN", "UNDER_REVIEW"] } },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
  ]);

  const totalRevenueInr = (totalRevenuePaise._sum.amountInr ?? 0) / 100;

  // Pending tasks count
  const totalPendingTasks =
    pendingMatchmakers + pendingMemberships + pendingReports;

  return (
    <div className="max-w-6xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Administration</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Platform overview and management console.
          </p>
        </div>
        {totalPendingTasks > 0 && (
          <Badge variant="warning" className="text-sm px-3 py-1">
            {totalPendingTasks} pending action{totalPendingTasks !== 1 ? "s" : ""}
          </Badge>
        )}
      </div>

      {/* ── Key Stats ──────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard
          label="Total Users"
          value={totalUsers}
          sub={`+${newUsersThisMonth} this month`}
          icon={Users}
          color="text-brand-500"
        />
        <StatCard
          label="Active Profiles"
          value={activeProfiles}
          sub={`${draftProfiles} drafts`}
          icon={FileText}
          color="text-green-500"
        />
        <StatCard
          label="Introductions"
          value={totalIntroductions}
          sub={`${activeIntroductions} active`}
          icon={Heart}
          color="text-pink-500"
        />
        <StatCard
          label="Revenue"
          value={formatCurrency(totalRevenuePaise._sum.amountInr ?? 0)}
          sub={`${totalActiveSubscriptions} active plans`}
          icon={CreditCard}
          color="text-emerald-500"
          valueIsString
        />
      </div>

      {/* ── User Metrics ───────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <Users className="h-4 w-4 text-brand-500" /> Users &amp; Accounts
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <MetricRow label="Total registered" value={totalUsers} />
              <MetricRow label="Active" value={activeUsers} variant="success" />
              <MetricRow label="Verified email" value={verifiedUsers} />
              <MetricRow label="Suspended" value={suspendedUsers} variant={suspendedUsers > 0 ? "danger" : "muted"} />
              <MetricRow label="New (30d)" value={newUsersThisMonth} variant="info" />
              <MetricRow label="New (7d)" value={newUsersLast7} variant="info" />
            </div>
            <div className="mt-3">
              <Button variant="outline" size="sm" asChild className="w-full">
                <Link href="/dashboard/admin/users">Manage Users</Link>
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <Award className="h-4 w-4 text-saffron-500" /> Matchmakers
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <MetricRow label="Total" value={totalMatchmakers} />
              <MetricRow label="Active / Verified" value={activeMatchmakers} variant="success" />
              <MetricRow label="Pending review" value={pendingMatchmakers} variant={pendingMatchmakers > 0 ? "warning" : "muted"} />
              <MetricRow label="Inactive / Rejected" value={totalMatchmakers - activeMatchmakers - pendingMatchmakers} />
            </div>
            {pendingMatchmakers > 0 && (
              <div className="mt-3 flex items-center gap-1 text-xs text-amber-600 bg-amber-50 rounded p-2">
                <Clock className="h-3 w-3" />
                {pendingMatchmakers} matchmaker verification{pendingMatchmakers !== 1 ? "s" : ""} awaiting review
              </div>
            )}
            <div className="mt-3">
              <Button variant="outline" size="sm" asChild className="w-full">
                <Link href="/dashboard/admin/matchmakers">Review Matchmakers</Link>
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <Heart className="h-4 w-4 text-pink-500" /> Introductions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <MetricRow label="Total" value={totalIntroductions} />
              <MetricRow label="Pending" value={pendingIntroductions} />
              <MetricRow label="Active" value={activeIntroductions} variant="success" />
              <MetricRow label="New (7d)" value={newIntrosLast7} variant="info" />
              <MetricRow label="Closed" value={closedIntroductions} />
              <MetricRow label="Expired" value={expiredIntroductions} variant={expiredIntroductions > 0 ? "warning" : "muted"} />
            </div>
            <div className="mt-3">
              <Button variant="outline" size="sm" asChild className="w-full">
                <Link href="/dashboard/admin/introductions">View Introductions</Link>
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <Building2 className="h-4 w-4 text-blue-500" /> Communities
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <MetricRow label="Total" value={totalCommunities} />
              <MetricRow label="Active" value={activeCommunities} variant="success" />
              <MetricRow label="Pending memberships" value={pendingMemberships} variant={pendingMemberships > 0 ? "warning" : "muted"} />
            </div>
            <div className="mt-3">
              <Button variant="outline" size="sm" asChild className="w-full">
                <Link href="/dashboard/admin/communities">Manage Communities</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* ── Quick Actions ──────────────────────────────────────────────────── */}
      <div>
        <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
          Admin Console
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <QuickLink href="/dashboard/admin/users" icon={Users} label="User Management" desc="View, search, suspend users" />
          <QuickLink href="/dashboard/admin/profiles" icon={FileText} label="Profiles" desc="Moderate matrimonial profiles" badge={draftProfiles > 0 ? String(draftProfiles) : undefined} />
          <QuickLink href="/dashboard/admin/reports" icon={AlertTriangle} label="Reports" desc={`${openReports + underReviewReports} open cases`} variant="warning" />
          <QuickLink href="/dashboard/admin/matchmakers" icon={Award} label="Matchmakers" desc="Verify & manage" badge={pendingMatchmakers > 0 ? String(pendingMatchmakers) : undefined} />
          <QuickLink href="/dashboard/admin/communities" icon={Building2} label="Communities" desc="Create & moderate" />
          <QuickLink href="/dashboard/admin/introductions" icon={Heart} label="Introductions" desc="Monitor & intervene" />
          <QuickLink href="/dashboard/admin/subscriptions" icon={CreditCard} label="Subscriptions" desc="Plans & transactions" />
          <QuickLink href="/dashboard/admin/audit-log" icon={Shield} label="Audit Log" desc="All sensitive actions" />
          <QuickLink href="/dashboard/admin/settings" icon={Activity} label="Platform Settings" desc="Configuration & branding" />
        </div>
      </div>

      {/* ── Pending Reports ────────────────────────────────────────────────── */}
      {recentReports.length > 0 && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-yellow-500" />
              Pending Reports
            </CardTitle>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/dashboard/admin/reports">View all</Link>
            </Button>
          </CardHeader>
          <CardContent className="space-y-2">
            {recentReports.map((report) => (
              <div
                key={report.id}
                className="flex items-center justify-between py-2 border-b last:border-0"
              >
                <div>
                  <p className="text-sm font-medium">
                    {report.category.replace(/_/g, " ")}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {formatRelativeTime(new Date(report.createdAt))}
                  </p>
                </div>
                <div className="flex gap-2 items-center">
                  <Badge
                    variant={report.status === "UNDER_REVIEW" ? "warning" : "default"}
                    className="text-xs"
                  >
                    {report.status.replace(/_/g, " ")}
                  </Badge>
                  <Button size="sm" variant="outline" asChild>
                    <Link href={`/dashboard/admin/reports/${report.id}`}>Review</Link>
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* ── Recent Audit Activity ──────────────────────────────────────────── */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <Activity className="h-4 w-4 text-blue-500" /> Recent Activity
          </CardTitle>
          <Button variant="ghost" size="sm" asChild>
            <Link href="/dashboard/admin/audit-log">View all</Link>
          </Button>
        </CardHeader>
        <CardContent>
          {recentAuditLogs.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">
              No audit events recorded yet.
            </p>
          ) : (
            <div className="space-y-1">
              {recentAuditLogs.map((log) => (
                <div
                  key={log.id}
                  className="flex items-center gap-3 py-1.5 text-sm border-b last:border-0"
                >
                  <span className="text-xs text-muted-foreground w-24 flex-shrink-0">
                    {formatRelativeTime(new Date(log.createdAt))}
                  </span>
                  <span className="font-mono text-xs text-brand-700 w-48 flex-shrink-0 truncate">
                    {log.action}
                  </span>
                  <span className="text-muted-foreground text-xs truncate">
                    {log.user?.name ?? log.userId ?? "system"}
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

function StatCard({
  label, value, sub, icon: Icon, color, valueIsString,
}: {
  label: string;
  value: number | string;
  sub?: string;
  icon: React.ElementType;
  color: string;
  valueIsString?: boolean;
}) {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs text-muted-foreground">{label}</p>
            <p className="text-2xl font-bold mt-1">{valueIsString ? value : value.toLocaleString("en-IN")}</p>
            {sub && <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>}
          </div>
          <Icon className={`h-8 w-8 ${color} opacity-80`} />
        </div>
      </CardContent>
    </Card>
  );
}

function MetricRow({
  label,
  value,
  variant = "default",
}: {
  label: string;
  value: number;
  variant?: "default" | "success" | "warning" | "danger" | "info" | "muted";
}) {
  const colorMap = {
    default: "text-foreground",
    success: "text-green-600",
    warning: "text-amber-600",
    danger: "text-red-600",
    info: "text-blue-600",
    muted: "text-muted-foreground",
  };
  return (
    <div className="flex items-center justify-between py-0.5">
      <span className="text-muted-foreground">{label}</span>
      <span className={`font-semibold tabular-nums ${colorMap[variant]}`}>
        {value.toLocaleString("en-IN")}
      </span>
    </div>
  );
}

function QuickLink({
  href,
  icon: Icon,
  label,
  desc,
  badge,
  variant = "default",
}: {
  href: string;
  icon: React.ElementType;
  label: string;
  desc: string;
  badge?: string;
  variant?: "default" | "warning";
}) {
  return (
    <Button
      variant="outline"
      className="h-auto py-4 flex-col gap-1 items-start relative"
      asChild
    >
      <Link href={href}>
        {badge && (
          <span className="absolute top-2 right-2 bg-amber-500 text-white text-xs rounded-full h-5 min-w-5 flex items-center justify-center px-1">
            {badge}
          </span>
        )}
        <Icon
          className={`h-5 w-5 mb-1 ${variant === "warning" ? "text-amber-500" : "text-brand-500"}`}
        />
        <span className="font-medium text-sm">{label}</span>
        <span className="text-xs text-muted-foreground font-normal">{desc}</span>
      </Link>
    </Button>
  );
}
