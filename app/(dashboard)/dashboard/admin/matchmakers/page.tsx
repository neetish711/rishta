import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ChevronLeft, Award, CheckCircle2, Clock, XCircle } from "lucide-react";
import { formatDate } from "@/lib/utils";
import { MatchmakerVerifyButtons } from "@/components/admin/matchmaker-verify-buttons";

export const metadata = { title: "Matchmakers — Admin" };

export default async function AdminMatchmakersPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const session = await auth();
  if (!session) redirect("/login");

  const isAdmin = await db.userRole.findFirst({
    where: { userId: session.user.id, role: "PLATFORM_ADMIN", isActive: true },
  });
  if (!isAdmin) redirect("/dashboard");

  const sp = await searchParams;
  const statusFilter = sp.status ?? "PENDING_REVIEW";

  const statuses = ["PENDING_REVIEW", "ACTIVE", "SUSPENDED", "REJECTED"];

  const matchmakers = await db.matchmakerProfile.findMany({
    where: { status: statusFilter as "PENDING_REVIEW" | "ACTIVE" | "SUSPENDED" | "REJECTED" },
    include: {
      user: { select: { id: true, name: true, email: true, createdAt: true } },
    },
    orderBy: { createdAt: "asc" },
  });

  const counts = await Promise.all(
    statuses.map((s) =>
      db.matchmakerProfile.count({ where: { status: s as "PENDING_REVIEW" | "ACTIVE" | "SUSPENDED" | "REJECTED" } })
    )
  );
  const countMap = Object.fromEntries(statuses.map((s, i) => [s, counts[i]]));

  return (
    <div className="max-w-4xl space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/dashboard/admin"><ChevronLeft className="h-4 w-4 mr-1" />Admin</Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Award className="h-6 w-6 text-brand-500" />
            Matchmaker Verification
          </h1>
          <p className="text-muted-foreground text-sm">Review and verify matchmaker registrations.</p>
        </div>
      </div>

      {/* Status filter tabs */}
      <div className="flex gap-2 flex-wrap">
        {statuses.map((s) => (
          <Link key={s} href={`?status=${s}`}>
            <Button variant={statusFilter === s ? "brand" : "outline"} size="sm" className="text-xs gap-1">
              {s.replace(/_/g, " ")}
              <Badge variant="default" className="ml-1 text-xs h-4 min-w-4 rounded-full px-1">
                {countMap[s]}
              </Badge>
            </Button>
          </Link>
        ))}
      </div>

      {matchmakers.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <Award className="h-12 w-12 mx-auto mb-3 opacity-30" />
          <p>No matchmakers with status: {statusFilter.replace(/_/g, " ")}.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {matchmakers.map((mm) => (
            <Card key={mm.id}>
              <CardContent className="p-4 space-y-3">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold">{mm.displayName}</span>
                      {mm.businessName && (
                        <span className="text-xs text-muted-foreground">· {mm.businessName}</span>
                      )}
                      {mm.isVerified && (
                        <Badge variant="brand" className="text-xs">
                          <CheckCircle2 className="h-3 w-3 mr-1" />Verified
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {mm.user.email} · Registered {formatDate(mm.user.createdAt)}
                    </p>
                    {mm.serviceAreas && (
                      <p className="text-xs text-muted-foreground">Service areas: {mm.serviceAreas}</p>
                    )}
                    {mm.bio && (
                      <p className="text-xs text-muted-foreground line-clamp-2 italic">"{mm.bio}"</p>
                    )}
                  </div>
                  <Badge variant={mm.status === "ACTIVE" ? "success" : mm.status === "REJECTED" || mm.status === "SUSPENDED" ? "destructive" : "warning"}>
                    {mm.status.replace(/_/g, " ")}
                  </Badge>
                </div>

                {(mm.status === "PENDING_REVIEW" || mm.status === "ACTIVE") && (
                  <MatchmakerVerifyButtons matchmakerId={mm.id} currentStatus={mm.status} />
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
