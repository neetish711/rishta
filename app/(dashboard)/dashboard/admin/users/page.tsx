import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { Prisma } from "@prisma/client";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { ChevronLeft, Search } from "lucide-react";
import { formatRelativeTime, formatDate } from "@/lib/utils";
import { AdminUserActions } from "@/components/admin/user-actions";

export const metadata = { title: "User Management — Admin" };

const PAGE_SIZE = 25;

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; role?: string; page?: string }>;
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
  const roleFilter = sp.role ?? "ALL";
  const page = Math.max(1, parseInt(sp.page ?? "1", 10));
  const skip = (page - 1) * PAGE_SIZE;

  // Build where clause
  const where: Prisma.UserWhereInput = {};

  if (query) {
    where.OR = [
      { name: { contains: query } },
      { email: { contains: query } },
    ];
  }

  if (statusFilter === "ACTIVE") {
    where.isActive = true;
    where.isSuspended = false;
  } else if (statusFilter === "SUSPENDED") {
    where.isSuspended = true;
  } else if (statusFilter === "INACTIVE") {
    where.isActive = false;
    where.isSuspended = false;
  }

  if (roleFilter !== "ALL") {
    where.roles = { some: { role: roleFilter as never, isActive: true } };
  }

  const [users, totalCount] = await Promise.all([
    db.user.findMany({
      where,
      include: {
        roles: { where: { isActive: true }, select: { role: true } },
        ownedProfiles: { select: { id: true, status: true, displayName: true } },
        _count: { select: { notifications: true } },
      },
      orderBy: { createdAt: "desc" },
      skip,
      take: PAGE_SIZE,
    }),
    db.user.count({ where }),
  ]);

  const totalPages = Math.ceil(totalCount / PAGE_SIZE);

  const statuses = ["ALL", "ACTIVE", "SUSPENDED", "INACTIVE"];
  const roles = ["ALL", "INDIVIDUAL", "FAMILY_REPRESENTATIVE", "MATCHMAKER", "COMMUNITY_ADMIN", "PLATFORM_ADMIN"];

  function buildUrl(params: Record<string, string>) {
    const merged = { q: query, status: statusFilter, role: roleFilter, page: "1", ...params };
    const qs = Object.entries(merged)
      .filter(([, v]) => v && v !== "ALL" && v !== "1")
      .map(([k, v]) => `${k}=${encodeURIComponent(v)}`)
      .join("&");
    return `/dashboard/admin/users${qs ? `?${qs}` : ""}`;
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
          <h1 className="text-2xl font-bold">User Management</h1>
          <p className="text-muted-foreground text-sm">
            {totalCount.toLocaleString("en-IN")} user{totalCount !== 1 ? "s" : ""} total
            {query ? ` matching "${query}"` : ""}
          </p>
        </div>
      </div>

      {/* Search + Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <form method="GET" action="/dashboard/admin/users" className="flex gap-2 flex-1">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              name="q"
              placeholder="Search by name or email…"
              defaultValue={query}
              className="pl-9"
            />
          </div>
          {statusFilter !== "ALL" && <input type="hidden" name="status" value={statusFilter} />}
          {roleFilter !== "ALL" && <input type="hidden" name="role" value={roleFilter} />}
          <Button type="submit" variant="brand" size="sm">Search</Button>
          {query && (
            <Button variant="ghost" size="sm" asChild>
              <Link href={buildUrl({ q: "" })}>Clear</Link>
            </Button>
          )}
        </form>
      </div>

      {/* Status filter tabs */}
      <div className="flex gap-2 flex-wrap">
        {statuses.map((s) => (
          <Link key={s} href={buildUrl({ status: s })}>
            <Button
              variant={statusFilter === s ? "brand" : "outline"}
              size="sm"
              className="text-xs"
            >
              {s === "ALL" ? "All Users" : s.replace(/_/g, " ")}
            </Button>
          </Link>
        ))}
        <div className="border-l mx-1" />
        {roles.map((r) => (
          <Link key={r} href={buildUrl({ role: r })}>
            <Button
              variant={roleFilter === r ? "default" : "outline"}
              size="sm"
              className="text-xs"
            >
              {r === "ALL" ? "All Roles" : r.toLowerCase().replace(/_/g, " ")}
            </Button>
          </Link>
        ))}
      </div>

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="text-left p-3 font-medium">User</th>
                  <th className="text-left p-3 font-medium">Status</th>
                  <th className="text-left p-3 font-medium">Roles</th>
                  <th className="text-left p-3 font-medium">Profiles</th>
                  <th className="text-left p-3 font-medium">Joined</th>
                  <th className="text-left p-3 font-medium">Last Login</th>
                  <th className="text-left p-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-muted-foreground">
                      No users found{query ? ` for "${query}"` : ""}.
                    </td>
                  </tr>
                ) : (
                  users.map((user) => {
                    const status = user.isSuspended
                      ? "SUSPENDED"
                      : user.isActive
                      ? "ACTIVE"
                      : "INACTIVE";
                    return (
                      <tr
                        key={user.id}
                        className="border-b hover:bg-muted/30 transition-colors"
                      >
                        <td className="p-3">
                          <div>
                            <p className="font-medium">{user.name ?? "—"}</p>
                            <p className="text-xs text-muted-foreground">{user.email}</p>
                            {user.phone && (
                              <p className="text-xs text-muted-foreground">{user.phone}</p>
                            )}
                          </div>
                        </td>
                        <td className="p-3">
                          <div className="space-y-1">
                            <Badge
                              variant={
                                status === "ACTIVE"
                                  ? "success"
                                  : status === "SUSPENDED"
                                  ? "destructive"
                                  : "default"
                              }
                              className="text-xs"
                            >
                              {status}
                            </Badge>
                            {user.emailVerified ? (
                              <Badge variant="info" className="text-xs block w-fit">
                                Email verified
                              </Badge>
                            ) : (
                              <Badge variant="warning" className="text-xs block w-fit">
                                Unverified
                              </Badge>
                            )}
                          </div>
                        </td>
                        <td className="p-3">
                          <div className="flex gap-1 flex-wrap">
                            {user.roles.map((r) => (
                              <Badge
                                key={r.role}
                                variant="default"
                                className="text-xs font-normal"
                              >
                                {r.role.toLowerCase().replace(/_/g, " ")}
                              </Badge>
                            ))}
                            {user.roles.length === 0 && (
                              <span className="text-muted-foreground text-xs">member</span>
                            )}
                          </div>
                        </td>
                        <td className="p-3">
                          <div className="text-xs space-y-0.5">
                            {user.ownedProfiles.length === 0 ? (
                              <span className="text-muted-foreground">—</span>
                            ) : (
                              user.ownedProfiles.map((p) => (
                                <div key={p.id} className="flex items-center gap-1">
                                  <span className="text-muted-foreground truncate max-w-24">
                                    {p.displayName}
                                  </span>
                                  <Badge
                                    variant={p.status === "ACTIVE" ? "success" : "default"}
                                    className="text-xs"
                                  >
                                    {p.status.toLowerCase()}
                                  </Badge>
                                </div>
                              ))
                            )}
                          </div>
                        </td>
                        <td className="p-3 text-muted-foreground text-xs">
                          {formatDate(user.createdAt)}
                        </td>
                        <td className="p-3 text-muted-foreground text-xs">
                          {user.lastLoginAt
                            ? formatRelativeTime(new Date(user.lastLoginAt))
                            : "—"}
                        </td>
                        <td className="p-3">
                          <div className="flex flex-col gap-1.5">
                            <AdminUserActions userId={user.id} currentStatus={status} />
                            <Button size="sm" variant="ghost" className="text-xs h-7" asChild>
                              <Link href={`/dashboard/admin/users/${user.id}`}>View Details</Link>
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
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
