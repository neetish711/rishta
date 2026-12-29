import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { Prisma } from "@prisma/client";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ChevronLeft, Heart, Clock } from "lucide-react";
import { formatDate, formatRelativeTime } from "@/lib/utils";

export const metadata = { title: "Introduction Administration — Admin" };

const PAGE_SIZE = 25;

const STATUS_VARIANT: Record<string, string> = {
  PENDING: "default",
  SEEKER_APPROVED: "warning",
  TARGET_PENDING: "warning",
  BOTH_APPROVED: "success",
  CONTACT_SHARED: "brand",
  DECLINED: "destructive",
  WITHDRAWN: "default",
  EXPIRED: "warning",
  CLOSED: "default",
};

export default async function AdminIntroductionsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; page?: string }>;
}) {
  const session = await auth();
  if (!session) redirect("/login");

  const isAdmin = await db.userRole.findFirst({
    where: { userId: session.user.id, role: "PLATFORM_ADMIN", isActive: true },
  });
  if (!isAdmin) redirect("/dashboard");

  const sp = await searchParams;
  const statusFilter = sp.status ?? "ALL";
  const page = Math.max(1, parseInt(sp.page ?? "1", 10));
  const skip = (page - 1) * PAGE_SIZE;

  const where: Prisma.IntroductionWhereInput =
    statusFilter !== "ALL"
      ? { status: statusFilter as Prisma.EnumIntroductionStatusFilter }
      : {};

  const [introductions, totalCount, statusCounts] = await Promise.all([
    db.introduction.findMany({
      where,
      include: {
        seekerProfile: {
          select: {
            id: true,
            displayName: true,
            owner: { select: { name: true, email: true } },
          },
        },
        targetProfile: {
          select: {
            id: true,
            displayName: true,
            owner: { select: { name: true, email: true } },
          },
        },
      },
      orderBy: { createdAt: "desc" },
      skip,
      take: PAGE_SIZE,
    }),
    db.introduction.count({ where }),
    Promise.all(
      ["ALL", "PENDING", "BOTH_APPROVED", "CONTACT_SHARED", "DECLINED", "EXPIRED", "CLOSED"].map(
        async (s) => ({
          status: s,
          count:
            s === "ALL"
              ? await db.introduction.count()
              : await db.introduction.count({ where: { status: s as never } }),
        })
      )
    ),
  ]);

  const totalPages = Math.ceil(totalCount / PAGE_SIZE);

  function buildUrl(params: Record<string, string>) {
    const merged = { status: statusFilter, page: "1", ...params };
    const qs = Object.entries(merged)
      .filter(([, v]) => v && v !== "ALL" && v !== "1")
      .map(([k, v]) => `${k}=${encodeURIComponent(v)}`)
      .join("&");
    return `/dashboard/admin/introductions${qs ? `?${qs}` : ""}`;
  }

  return (
    <div className="max-w-6xl space-y-5">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/dashboard/admin">
            <ChevronLeft className="h-4 w-4 mr-1" />Admin
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Heart className="h-6 w-6 text-pink-500" /> Introduction Administration
          </h1>
          <p className="text-muted-foreground text-sm">
            {totalCount.toLocaleString("en-IN")} introduction{totalCount !== 1 ? "s" : ""}
          </p>
        </div>
      </div>

      {/* Status filter tabs */}
      <div className="flex gap-2 flex-wrap">
        {statusCounts.map(({ status, count }) => (
          <Link key={status} href={buildUrl({ status })}>
            <Button
              variant={statusFilter === status ? "brand" : "outline"}
              size="sm"
              className="text-xs gap-1"
            >
              {status === "ALL" ? "All" : status.replace(/_/g, " ")}
              <Badge variant="default" className="ml-1 h-4 min-w-4 text-xs rounded-full px-1">
                {count}
              </Badge>
            </Button>
          </Link>
        ))}
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="text-left p-3 font-medium">Seeker</th>
                  <th className="text-left p-3 font-medium">Target</th>
                  <th className="text-left p-3 font-medium">Status</th>
                  <th className="text-left p-3 font-medium">Created</th>
                  <th className="text-left p-3 font-medium">Expires</th>
                </tr>
              </thead>
              <tbody>
                {introductions.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-muted-foreground">
                      No introductions found.
                    </td>
                  </tr>
                ) : (
                  introductions.map((intro) => (
                    <tr
                      key={intro.id}
                      className="border-b hover:bg-muted/30 transition-colors"
                    >
                      <td className="p-3">
                        <p className="font-medium text-sm">
                          {intro.seekerProfile.displayName}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {intro.seekerProfile.owner.email}
                        </p>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {intro.seekerApproved ? "✓ Approved" : "⌛ Pending"}
                        </p>
                      </td>
                      <td className="p-3">
                        <p className="font-medium text-sm">
                          {intro.targetProfile.displayName}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {intro.targetProfile.owner.email}
                        </p>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {intro.targetApproved ? "✓ Approved" : "⌛ Pending"}
                        </p>
                      </td>
                      <td className="p-3">
                        <Badge
                          variant={(STATUS_VARIANT[intro.status] ?? "default") as never}
                          className="text-xs"
                        >
                          {intro.status.replace(/_/g, " ")}
                        </Badge>
                      </td>
                      <td className="p-3 text-xs text-muted-foreground">
                        {formatRelativeTime(new Date(intro.createdAt))}
                      </td>
                      <td className="p-3 text-xs">
                        {intro.expiresAt ? (
                          <span
                            className={
                              new Date(intro.expiresAt) < new Date()
                                ? "text-red-500"
                                : "text-muted-foreground"
                            }
                          >
                            {formatDate(intro.expiresAt)}
                          </span>
                        ) : (
                          <span className="text-muted-foreground">—</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            Showing {skip + 1}–{Math.min(skip + PAGE_SIZE, totalCount)} of {totalCount}
          </p>
          <div className="flex gap-2">
            {page > 1 && (
              <Button variant="outline" size="sm" asChild>
                <Link href={buildUrl({ page: String(page - 1) })}>Previous</Link>
              </Button>
            )}
            <span className="flex items-center px-3 text-sm text-muted-foreground">
              {page} / {totalPages}
            </span>
            {page < totalPages && (
              <Button variant="outline" size="sm" asChild>
                <Link href={buildUrl({ page: String(page + 1) })}>Next</Link>
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
