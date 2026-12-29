import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ChevronLeft } from "lucide-react";
import { formatDate } from "@/lib/utils";
import { ReportActionButtons } from "@/components/admin/report-action-buttons";

type Props = { params: Promise<{ reportId: string }> };

export default async function AdminReportDetailPage({ params }: Props) {
  const session = await auth();
  if (!session) redirect("/login");

  const isAdmin = await db.userRole.findFirst({
    where: { userId: session.user.id, role: "PLATFORM_ADMIN", isActive: true },
  });
  if (!isAdmin) redirect("/dashboard");

  const { reportId } = await params;

  const report = await db.report.findUnique({
    where: { id: reportId },
    include: {
      reporter: { select: { id: true, name: true, email: true } },
      profile: { select: { id: true, displayName: true, currentCity: true, currentState: true } },
    },
  });

  if (!report) notFound();

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/dashboard/admin/reports">
            <ChevronLeft className="h-4 w-4 mr-1" />Reports
          </Link>
        </Button>
      </div>

      <div>
        <h1 className="text-2xl font-bold">Report Review</h1>
        <p className="text-muted-foreground text-sm">ID: {report.id}</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm flex items-center justify-between">
            Report Details
            <Badge variant={report.status === "OPEN" ? "warning" : report.status === "RESOLVED" ? "success" : "default"}>
              {report.status.replace(/_/g, " ")}
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-xs text-muted-foreground">Category</p>
              <p className="font-medium">{report.category.replace(/_/g, " ")}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Submitted</p>
              <p className="font-medium">{formatDate(report.createdAt)}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Reporter</p>
              <p className="font-medium">{report.reporter?.name ?? "Unknown"}</p>
              <p className="text-xs text-muted-foreground">{report.reporter?.email}</p>
            </div>
            {report.profile && (
              <div>
                <p className="text-xs text-muted-foreground">Reported Profile</p>
                <Link href={`/dashboard/matches/${report.profile.id}`} className="font-medium text-brand-600 hover:underline">
                  {report.profile.displayName}
                </Link>
              </div>
            )}
          </div>
          <div>
            <p className="text-xs text-muted-foreground mb-1">Description</p>
            <p className="text-sm bg-muted rounded-lg p-3 whitespace-pre-wrap">{report.description}</p>
          </div>
          {report.resolution && (
            <div>
              <p className="text-xs text-muted-foreground mb-1">Resolution Notes</p>
              <p className="text-sm bg-muted rounded-lg p-3 whitespace-pre-wrap">{report.resolution}</p>
            </div>
          )}
        </CardContent>
      </Card>

      {report.status === "OPEN" || report.status === "UNDER_REVIEW" ? (
        <ReportActionButtons reportId={report.id} currentStatus={report.status} />
      ) : (
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">
              This report has been {report.status.toLowerCase().replace(/_/g, " ")} and requires no further action.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
