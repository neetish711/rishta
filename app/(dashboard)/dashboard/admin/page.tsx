import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users, Shield, FileText, AlertTriangle, Activity } from "lucide-react";
import { formatRelativeTime } from "@/lib/utils";

export default async function AdminPage() {
  const session = await auth();
  if (!session) return null;

  const isAdmin = await db.userRole.findFirst({
    where: { userId: session.user.id, role: "PLATFORM_ADMIN", isActive: true },
  });
  if (!isAdmin) redirect("/dashboard");

  const [userCount, profileCount, reportCount, recentAuditLogs] = await Promise.all([
    db.user.count({ where: { isActive: true } }),
    db.matrimonialProfile.count({ where: { status: "ACTIVE" } }),
    db.report.count({ where: { status: "OPEN" } }),
    db.auditLog.findMany({
      include: { user: { select: { name: true, email: true } } },
      orderBy: { createdAt: "desc" },
      take: 20,
    }),
  ]);

  const pendingReports = await db.report.findMany({
    where: { status: "OPEN" },
    orderBy: { createdAt: "desc" },
    take: 5,
  });

  return (
    <div className="max-w-5xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Administration</h1>
        <p className="text-muted-foreground text-sm mt-1">Platform management and monitoring.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <Users className="h-8 w-8 text-brand-500" />
            <div>
              <p className="text-2xl font-bold">{userCount}</p>
              <p className="text-xs text-muted-foreground">Active Users</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <FileText className="h-8 w-8 text-green-500" />
            <div>
              <p className="text-2xl font-bold">{profileCount}</p>
              <p className="text-xs text-muted-foreground">Active Profiles</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <AlertTriangle className="h-8 w-8 text-yellow-500" />
            <div>
              <p className="text-2xl font-bold">{reportCount}</p>
              <p className="text-xs text-muted-foreground">Pending Reports</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <Activity className="h-8 w-8 text-blue-500" />
            <div>
              <p className="text-2xl font-bold">{recentAuditLogs.length}</p>
              <p className="text-xs text-muted-foreground">Recent Actions</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick links */}
      <div className="grid gap-3 sm:grid-cols-3">
        <Button variant="outline" className="h-auto py-4 flex-col gap-1" asChild>
          <Link href="/dashboard/admin/users">
            <Users className="h-5 w-5 mb-1" />
            <span className="font-medium">User Management</span>
            <span className="text-xs text-muted-foreground">View, suspend, verify users</span>
          </Link>
        </Button>
        <Button variant="outline" className="h-auto py-4 flex-col gap-1" asChild>
          <Link href="/dashboard/admin/reports">
            <AlertTriangle className="h-5 w-5 mb-1" />
            <span className="font-medium">Reports</span>
            <span className="text-xs text-muted-foreground">{reportCount} pending review</span>
          </Link>
        </Button>
        <Button variant="outline" className="h-auto py-4 flex-col gap-1" asChild>
          <Link href="/dashboard/admin/audit-log">
            <Shield className="h-5 w-5 mb-1" />
            <span className="font-medium">Audit Log</span>
            <span className="text-xs text-muted-foreground">All sensitive actions</span>
          </Link>
        </Button>
      </div>

      {/* Pending Reports */}
      {pendingReports.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-yellow-500" />
              Pending Reports
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {pendingReports.map((report) => (
              <div key={report.id} className="flex items-center justify-between py-2 border-b last:border-0">
                <div>
                  <p className="text-sm font-medium">
                    {report.category.replace(/_/g, " ")}
                  </p>
                  <p className="text-xs text-muted-foreground">{formatRelativeTime(new Date(report.createdAt))}</p>
                </div>
                <div className="flex gap-2">
                  <Badge variant="warning">Open</Badge>
                  <Button size="sm" variant="outline" asChild>
                    <Link href={`/dashboard/admin/reports/${report.id}`}>Review</Link>
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Recent Audit Log */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base">Recent Activity Log</CardTitle>
          <Button variant="ghost" size="sm" asChild>
            <Link href="/dashboard/admin/audit-log">View all</Link>
          </Button>
        </CardHeader>
        <CardContent>
          <div className="space-y-1">
            {recentAuditLogs.map((log) => (
              <div key={log.id} className="flex items-center gap-3 py-1.5 text-sm border-b last:border-0">
                <span className="text-xs text-muted-foreground w-24 flex-shrink-0">
                  {formatRelativeTime(new Date(log.createdAt))}
                </span>
                <span className="font-mono text-xs text-brand-700 w-40 flex-shrink-0 truncate">{log.action}</span>
                <span className="text-muted-foreground text-xs truncate">{log.user?.name ?? log.userId}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
