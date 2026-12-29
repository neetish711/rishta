import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ChevronLeft, AlertTriangle, ExternalLink } from "lucide-react";
import { formatRelativeTime } from "@/lib/utils";

const STATUS_BADGE: Record<string, { label: string; variant: "default" | "warning" | "destructive" | "success" }> = {
  OPEN: { label: "Open", variant: "warning" },
  UNDER_REVIEW: { label: "Under Review", variant: "default" },
  RESOLVED: { label: "Resolved", variant: "success" },
  DISMISSED: { label: "Dismissed", variant: "default" },
};

export const metadata = { title: "Reports — Admin" };

export default async function AdminReportsPage({ searchParams }: { searchParams: Promise<{ status?: string; page?: string }> }) {
  const session = await auth();
  if (!session) redirect("/login");

  const isAdmin = await db.userRole.findFirst({
    where: { userId: session.user.id, role: "PLATFORM_ADMIN", isActive: true },
  });
  if (!isAdmin) redirect("/dashboard");

  const sp = await searchParams;
  const status = sp.status ?? "OPEN";
  const page = parseInt(sp.page ?? "1");
  const limit = 20;

  const [reports, total] = await Promise.all([
    db.report.findMany({
      where: { status: status as "OPEN" | "UNDER_REVIEW" | "RESOLVED" | "DISMISSED" },
      include: {
        reporter: { select: { id: true, name: true, email: true } },
        profile: { select: { id: true, displayName: true } },
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    db.report.count({ where: { status: status as "OPEN" | "UNDER_REVIEW" | "RESOLVED" | "DISMISSED" } }),
  ]);

  const statuses = ["OPEN", "UNDER_REVIEW", "RESOLVED", "DISMISSED"];

  return (
    <div className="max-w-4xl space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/dashboard/admin"><ChevronLeft className="h-4 w-4 mr-1" />Admin</Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold">Reports</h1>
          <p className="text-muted-foreground text-sm">User-submitted reports requiring review.</p>
        </div>
      </div>

      {/* Status filter tabs */}
      <div className="flex gap-2 flex-wrap">
        {statuses.map((s) => (
          <Link key={s} href={`?status=${s}&page=1`}>
            <Button
              variant={status === s ? "brand" : "outline"}
              size="sm"
              className="text-xs"
            >
              {s.replace(/_/g, " ")}
            </Button>
          </Link>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm text-muted-foreground">
            {total} report{total !== 1 ? "s" : ""} · Page {page}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {reports.length === 0 ? (
            <p className="text-center py-8 text-muted-foreground">No reports with status: {status}.</p>
          ) : (
            <div className="space-y-3">
              {reports.map((report) => {
                const cfg = STATUS_BADGE[report.status] ?? { label: report.status, variant: "default" as const };
                return (
                  <div key={report.id} className="flex items-start justify-between gap-4 p-3 rounded-lg border hover:bg-muted/50 transition-colors">
                    <div className="flex-1 space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-medium text-sm">{report.category.replace(/_/g, " ")}</span>
                        <Badge variant={cfg.variant as "default"}>{cfg.label}</Badge>
                      </div>
                      <p className="text-xs text-muted-foreground line-clamp-2">{report.description}</p>
                      <div className="flex items-center gap-3 text-xs text-muted-foreground">
                        <span>By: {report.reporter?.name ?? "Unknown"}</span>
                        {report.profile && <span>Profile: {report.profile.displayName}</span>}
                        <span>{formatRelativeTime(new Date(report.createdAt))}</span>
                      </div>
                    </div>
                    <Button size="sm" variant="outline" asChild>
                      <Link href={`/dashboard/admin/reports/${report.id}`}>
                        <ExternalLink className="h-3 w-3 mr-1" />
                        Review
                      </Link>
                    </Button>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Pagination */}
      {total > limit && (
        <div className="flex justify-center gap-2">
          {page > 1 && (
            <Link href={`?status=${status}&page=${page - 1}`}>
              <Button variant="outline" size="sm">Previous</Button>
            </Link>
          )}
          <span className="text-sm text-muted-foreground self-center">
            Page {page} of {Math.ceil(total / limit)}
          </span>
          {page < Math.ceil(total / limit) && (
            <Link href={`?status=${status}&page=${page + 1}`}>
              <Button variant="outline" size="sm">Next</Button>
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
