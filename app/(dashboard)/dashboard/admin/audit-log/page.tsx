import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ChevronLeft, Shield } from "lucide-react";
import { formatDate } from "@/lib/utils";

export const metadata = { title: "Audit Log — Admin" };

export default async function AuditLogPage({ searchParams }: { searchParams: Promise<{ page?: string; action?: string }> }) {
  const session = await auth();
  if (!session) redirect("/login");

  const isAdmin = await db.userRole.findFirst({
    where: { userId: session.user.id, role: "PLATFORM_ADMIN", isActive: true },
  });
  if (!isAdmin) redirect("/dashboard");

  const sp = await searchParams;
  const page = parseInt(sp.page ?? "1");
  const action = sp.action;
  const limit = 50;

  const where = action ? { action } : {};

  const [logs, total] = await Promise.all([
    db.auditLog.findMany({
      where,
      include: { user: { select: { name: true, email: true } } },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    db.auditLog.count({ where }),
  ]);

  return (
    <div className="max-w-5xl space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/dashboard/admin">
            <ChevronLeft className="h-4 w-4 mr-1" />Admin
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Shield className="h-6 w-6 text-brand-500" />
            Audit Log
          </h1>
          <p className="text-muted-foreground text-sm">All sensitive platform actions.</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm text-muted-foreground">
            {total} log entr{total !== 1 ? "ies" : "y"} · Page {page}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {logs.length === 0 ? (
            <p className="text-center py-8 text-muted-foreground">No audit log entries found.</p>
          ) : (
            <div className="space-y-0.5">
              {logs.map((log) => (
                <div
                  key={log.id}
                  className="grid grid-cols-[140px_1fr_1fr_1fr] gap-3 py-2 px-2 text-xs border-b last:border-0 hover:bg-muted/30 rounded"
                >
                  <span className="text-muted-foreground">{formatDate(log.createdAt, "dd MMM HH:mm")}</span>
                  <span className="font-mono text-brand-700 font-medium truncate">{log.action}</span>
                  <span className="text-muted-foreground truncate">{log.user?.name ?? log.userId}</span>
                  <span className="text-muted-foreground truncate">
                    {log.entityType}{log.entityId && ` · ${log.entityId.slice(0, 8)}…`}
                    {log.ipAddress && ` · ${log.ipAddress}`}
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {total > limit && (
        <div className="flex justify-center gap-2">
          {page > 1 && (
            <Link href={`?page=${page - 1}${action ? `&action=${action}` : ""}`}>
              <Button variant="outline" size="sm">Previous</Button>
            </Link>
          )}
          <span className="text-sm text-muted-foreground self-center">
            Page {page} of {Math.ceil(total / limit)}
          </span>
          {page < Math.ceil(total / limit) && (
            <Link href={`?page=${page + 1}${action ? `&action=${action}` : ""}`}>
              <Button variant="outline" size="sm">Next</Button>
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
