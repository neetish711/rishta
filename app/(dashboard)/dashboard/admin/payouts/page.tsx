import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PayoutsPanel } from "@/components/admin/payouts-panel";

export const metadata = { title: "Payouts — Admin" };

export default async function AdminPayoutsPage() {
  const session = await auth();
  if (!session?.user.roles.includes("PLATFORM_ADMIN")) redirect("/dashboard");

  const [pending, recent] = await Promise.all([
    db.matchmakerPayout.findMany({
      where: { status: "PENDING" },
      orderBy: { createdAt: "asc" },
      include: {
        matchmaker: { select: { displayName: true, businessName: true } },
      },
    }),
    db.matchmakerPayout.findMany({
      where: { status: { not: "PENDING" } },
      orderBy: { createdAt: "desc" },
      take: 20,
      include: {
        matchmaker: { select: { displayName: true } },
      },
    }),
  ]);

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Matchmaker Payouts</h1>
          <p className="text-muted-foreground text-sm">Process pending payouts to matchmakers.</p>
        </div>
        <Badge variant="secondary">{pending.length} pending</Badge>
      </div>

      <PayoutsPanel pending={pending as never} recent={recent as never} adminId={session.user.id} />
    </div>
  );
}
