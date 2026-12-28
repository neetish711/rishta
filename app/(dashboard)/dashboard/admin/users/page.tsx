import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatRelativeTime } from "@/lib/utils";
import { AdminUserActions } from "@/components/admin/user-actions";

export default async function AdminUsersPage() {
  const session = await auth();
  if (!session) return null;

  const isAdmin = await db.userRole.findFirst({
    where: { userId: session.user.id, role: "PLATFORM_ADMIN", isActive: true },
  });
  if (!isAdmin) redirect("/dashboard");

  const users = await db.user.findMany({
    include: {
      roles: { where: { isActive: true }, select: { role: true } },
      ownedProfiles: { select: { id: true, status: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return (
    <div className="max-w-5xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">User Management</h1>
        <p className="text-muted-foreground text-sm mt-1">{users.length} users (most recent 50 shown).</p>
      </div>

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
                  <th className="text-left p-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => {
                  const status = user.isSuspended ? "SUSPENDED" : user.isActive ? "ACTIVE" : "INACTIVE";
                  return (
                    <tr key={user.id} className="border-b hover:bg-muted/30 transition-colors">
                      <td className="p-3">
                        <div>
                          <p className="font-medium">{user.name}</p>
                          <p className="text-xs text-muted-foreground">{user.email}</p>
                        </div>
                      </td>
                      <td className="p-3">
                        <Badge
                          variant={
                            status === "ACTIVE" ? "success" :
                            status === "SUSPENDED" ? "destructive" :
                            "default"
                          }
                          className="text-xs"
                        >
                          {status}
                        </Badge>
                        {user.emailVerified && (
                          <Badge variant="info" className="text-xs ml-1">Email Verified</Badge>
                        )}
                      </td>
                      <td className="p-3">
                        <div className="flex gap-1 flex-wrap">
                          {user.roles.map((r) => (
                            <Badge key={r.role} variant="default" className="text-xs font-normal">
                              {r.role.toLowerCase().replace(/_/g, " ")}
                            </Badge>
                          ))}
                        </div>
                      </td>
                      <td className="p-3 text-muted-foreground">
                        {user.ownedProfiles.length > 0
                          ? user.ownedProfiles.map((p) => p.status).join(", ")
                          : "—"}
                      </td>
                      <td className="p-3 text-muted-foreground text-xs">
                        {formatRelativeTime(new Date(user.createdAt))}
                      </td>
                      <td className="p-3">
                        <AdminUserActions userId={user.id} currentStatus={status} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
