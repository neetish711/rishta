import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { Prisma } from "@prisma/client";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { ChevronLeft, Search, User } from "lucide-react";
import { formatDate, formatRelativeTime, calculateAge } from "@/lib/utils";
import { ProfileAdminActions } from "@/components/admin/profile-actions";

export const metadata = { title: "Profile Administration — Admin" };

const PAGE_SIZE = 25;

export default async function AdminProfilesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; page?: string }>;
}) {
  const session = await auth();
  if (!session) redirect("/login");

  const isAdmin = await db.userRole.findFirst({
    where: { userId: session.user.id, role: "PLATFORM_ADMIN", isActive: true },
  });
  if (!isAdmin) redirect("/dashboard");

  const sp = await searchParams;
  const query = sp.q?.trim() ?? "";
  const statusFilter = sp.status ?? "ALL";
  const page = Math.max(1, parseInt(sp.page ?? "1", 10));
  const skip = (page - 1) * PAGE_SIZE;

  const where: Prisma.MatrimonialProfileWhereInput = {};

  if (query) {
    where.OR = [
      { displayName: { contains: query } },
      { currentCity: { contains: query } },
      { occupation: { contains: query } },
    ];
  }

  if (statusFilter !== "ALL") {
    where.status = statusFilter as never;
  }

  const [profiles, totalCount] = await Promise.all([
    db.matrimonialProfile.findMany({
      where,
      include: {
        owner: { select: { id: true, name: true, email: true } },
        photos: { where: { isPrimary: true }, take: 1 },
        _count: { select: { managers: true, interestsFrom: true } },
      },
      orderBy: { createdAt: "desc" },
      skip,
      take: PAGE_SIZE,
    }),
    db.matrimonialProfile.count({ where }),
  ]);

  const totalPages = Math.ceil(totalCount / PAGE_SIZE);
  const statuses = ["ALL", "DRAFT", "ACTIVE", "INACTIVE", "SUSPENDED", "PENDING_CONSENT"];

  function buildUrl(params: Record<string, string>) {
    const merged = { q: query, status: statusFilter, page: "1", ...params };
    const qs = Object.entries(merged)
      .filter(([, v]) => v && v !== "ALL" && v !== "1")
      .map(([k, v]) => `${k}=${encodeURIComponent(v)}`)
      .join("&");
    return `/dashboard/admin/profiles${qs ? `?${qs}` : ""}`;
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
          <h1 className="text-2xl font-bold">Profile Administration</h1>
          <p className="text-muted-foreground text-sm">
            {totalCount.toLocaleString("en-IN")} profile{totalCount !== 1 ? "s" : ""} total
          </p>
        </div>
      </div>

      {/* Search */}
      <form method="GET" action="/dashboard/admin/profiles" className="flex gap-2 max-w-md">
        <div className="relative flex-1">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            name="q"
            placeholder="Search by name, city, occupation…"
            defaultValue={query}
            className="pl-9"
          />
        </div>
        {statusFilter !== "ALL" && <input type="hidden" name="status" value={statusFilter} />}
        <Button type="submit" variant="brand" size="sm">Search</Button>
      </form>

      {/* Status tabs */}
      <div className="flex gap-2 flex-wrap">
        {statuses.map((s) => (
          <Link key={s} href={buildUrl({ status: s })}>
            <Button variant={statusFilter === s ? "brand" : "outline"} size="sm" className="text-xs">
              {s === "ALL" ? "All" : s.replace(/_/g, " ")}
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
                  <th className="text-left p-3 font-medium">Profile</th>
                  <th className="text-left p-3 font-medium">Owner</th>
                  <th className="text-left p-3 font-medium">Status</th>
                  <th className="text-left p-3 font-medium">Details</th>
                  <th className="text-left p-3 font-medium">Created</th>
                  <th className="text-left p-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {profiles.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-muted-foreground">
                      No profiles found.
                    </td>
                  </tr>
                ) : (
                  profiles.map((p) => (
                    <tr key={p.id} className="border-b hover:bg-muted/30 transition-colors">
                      <td className="p-3">
                        <div className="flex items-center gap-2">
                          <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center flex-shrink-0">
                            {p.photos[0] ? (
                              <img
                                src={p.photos[0].url}
                                alt=""
                                className="h-8 w-8 rounded-full object-cover"
                              />
                            ) : (
                              <User className="h-4 w-4 text-muted-foreground" />
                            )}
                          </div>
                          <div>
                            <p className="font-medium">{p.displayName}</p>
                            <p className="text-xs text-muted-foreground">
                              {calculateAge(new Date(p.dateOfBirth))} yrs · {p.gender.toLowerCase()}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="p-3">
                        <div>
                          <p className="text-xs font-medium">{p.owner.name ?? "—"}</p>
                          <p className="text-xs text-muted-foreground">{p.owner.email}</p>
                        </div>
                      </td>
                      <td className="p-3">
                        <Badge
                          variant={
                            p.status === "ACTIVE"
                              ? "success"
                              : p.status === "SUSPENDED"
                              ? "destructive"
                              : p.status === "DRAFT"
                              ? "default"
                              : "warning"
                          }
                          className="text-xs"
                        >
                          {p.status.replace(/_/g, " ")}
                        </Badge>
                        {p.consentGiven && (
                          <Badge variant="info" className="text-xs mt-0.5 block w-fit">
                            Consent given
                          </Badge>
                        )}
                      </td>
                      <td className="p-3 text-xs text-muted-foreground">
                        <p>{p.currentCity}{p.currentState ? `, ${p.currentState}` : ""}</p>
                        {p.occupation && <p>{p.occupation}</p>}
                        <p>{p._count.managers} managers · {p._count.interestsFrom} interests</p>
                      </td>
                      <td className="p-3 text-xs text-muted-foreground">
                        {formatDate(p.createdAt)}
                      </td>
                      <td className="p-3">
                        <ProfileAdminActions profileId={p.id} currentStatus={p.status} />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Pagination */}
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
