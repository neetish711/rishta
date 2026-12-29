import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CommissionConfigForm } from "@/components/admin/commission-config-form";

export const metadata = { title: "Commission Config — Admin" };

export default async function AdminCommissionPage() {
  const session = await auth();
  if (!session?.user.roles.includes("PLATFORM_ADMIN")) redirect("/dashboard");

  const configs = await db.platformCommissionConfig.findMany({
    orderBy: { effectiveFrom: "desc" },
    take: 10,
  });

  const active = configs.find((c) => c.isActive);

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Platform Commission</h1>
        <p className="text-muted-foreground text-sm">Configure the commission rate charged on matchmaker payments.</p>
      </div>

      {active && (
        <Card className="border-primary/40 bg-primary/5">
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2">
              Current Rate
              <Badge variant="success" className="text-xs">Active</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{(active.rate * 100).toFixed(0)}%</p>
            <p className="text-sm text-muted-foreground">Minimum ₹{(active.minAmountInr / 100).toFixed(0)} per transaction</p>
            {active.note && <p className="text-xs text-muted-foreground mt-1">{active.note}</p>}
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Update Commission Rate</CardTitle>
        </CardHeader>
        <CardContent>
          <CommissionConfigForm adminId={session.user.id} currentRate={active?.rate ?? 0.2} currentMin={active?.minAmountInr ?? 100000} />
        </CardContent>
      </Card>

      {configs.length > 1 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">History</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {configs.map((c) => (
                <div key={c.id} className="flex items-center justify-between text-sm border-b last:border-0 py-1.5">
                  <div>
                    <span className="font-medium">{(c.rate * 100).toFixed(0)}%</span>
                    <span className="text-muted-foreground ml-2">min ₹{(c.minAmountInr / 100).toFixed(0)}</span>
                    {c.note && <span className="text-muted-foreground ml-2 text-xs">· {c.note}</span>}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground">{new Date(c.effectiveFrom).toLocaleDateString()}</span>
                    {c.isActive && <Badge variant="success" className="text-xs">Active</Badge>}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
