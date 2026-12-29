import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ChevronLeft, CreditCard, TrendingUp, AlertCircle } from "lucide-react";
import { formatDate, formatCurrency } from "@/lib/utils";
import { subDays } from "date-fns";

export const metadata = { title: "Subscription Administration — Admin" };

const PAGE_SIZE = 25;

export default async function AdminSubscriptionsPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; page?: string }>;
}) {
  const session = await auth();
  if (!session) redirect("/login");

  const isAdmin = await db.userRole.findFirst({
    where: { userId: session.user.id, role: "PLATFORM_ADMIN", isActive: true },
  });
  if (!isAdmin) redirect("/dashboard");

  const sp = await searchParams;
  const tab = sp.tab ?? "subscriptions";
  const page = Math.max(1, parseInt(sp.page ?? "1", 10));
  const skip = (page - 1) * PAGE_SIZE;

  const thirtyDaysAgo = subDays(new Date(), 30);

  const [
    subscriptions,
    totalSubs,
    activeSubs,
    expiredSubs,
    payments,
    totalPayments,
    totalRevenue,
    revenueThisMonth,
    plans,
  ] = await Promise.all([
    db.subscription.findMany({
      include: {
        user: { select: { id: true, name: true, email: true } },
        plan: { select: { name: true, type: true, priceInr: true } },
        payments: { orderBy: { createdAt: "desc" }, take: 1 },
      },
      orderBy: { createdAt: "desc" },
      skip,
      take: PAGE_SIZE,
    }),
    db.subscription.count(),
    db.subscription.count({ where: { status: "ACTIVE" } }),
    db.subscription.count({ where: { status: "EXPIRED" } }),
    db.payment.findMany({
      include: {
        user: { select: { name: true, email: true } },
        subscription: { include: { plan: { select: { name: true } } } },
      },
      orderBy: { createdAt: "desc" },
      skip,
      take: PAGE_SIZE,
    }),
    db.payment.count(),
    db.payment.aggregate({ where: { status: "COMPLETED" }, _sum: { amountInr: true } }),
    db.payment.aggregate({
      where: { status: "COMPLETED", paidAt: { gte: thirtyDaysAgo } },
      _sum: { amountInr: true },
    }),
    db.plan.findMany({ where: { isActive: true }, orderBy: { priceInr: "asc" } }),
  ]);

  const totalPages = tab === "payments"
    ? Math.ceil(totalPayments / PAGE_SIZE)
    : Math.ceil(totalSubs / PAGE_SIZE);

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
            <CreditCard className="h-6 w-6 text-emerald-500" /> Subscription Administration
          </h1>
        </div>
      </div>

      {/* Revenue summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Total Revenue</p>
            <p className="text-2xl font-bold mt-1">
              {formatCurrency(totalRevenue._sum.amountInr ?? 0)}
            </p>
            <p className="text-xs text-muted-foreground">all time</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Revenue (30d)</p>
            <p className="text-2xl font-bold mt-1">
              {formatCurrency(revenueThisMonth._sum.amountInr ?? 0)}
            </p>
            <p className="text-xs text-muted-foreground">last 30 days</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Active Plans</p>
            <p className="text-2xl font-bold mt-1">{activeSubs}</p>
            <p className="text-xs text-muted-foreground">current</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Expired Plans</p>
            <p className="text-2xl font-bold mt-1">{expiredSubs}</p>
            <p className="text-xs text-muted-foreground">total</p>
          </CardContent>
        </Card>
      </div>

      {/* Plan summary */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <TrendingUp className="h-4 w-4" /> Available Plans
          </CardTitle>
        </CardHeader>
        <CardContent>
          {plans.length === 0 ? (
            <div className="flex items-center gap-2 p-3 text-sm text-amber-600 bg-amber-50 rounded">
              <AlertCircle className="h-4 w-4" />
              No plans configured. Run the seed script to add default plans.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {plans.map((plan) => (
                <div key={plan.id} className="border rounded-lg p-3 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="font-medium">{plan.name}</span>
                    <Badge variant="default" className="text-xs">{plan.type.replace(/_/g, " ")}</Badge>
                  </div>
                  <p className="text-lg font-bold mt-1">{formatCurrency(plan.priceInr)}</p>
                  <p className="text-xs text-muted-foreground">{plan.durationDays} days</p>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Tabs */}
      <div className="flex gap-2">
        {[
          { key: "subscriptions", label: `Subscriptions (${totalSubs})` },
          { key: "payments", label: `Payments (${totalPayments})` },
        ].map((t) => (
          <Link key={t.key} href={`?tab=${t.key}`}>
            <Button
              variant={tab === t.key ? "brand" : "outline"}
              size="sm"
              className="text-xs"
            >
              {t.label}
            </Button>
          </Link>
        ))}
      </div>

      {/* Subscriptions table */}
      {tab === "subscriptions" && (
        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="text-left p-3 font-medium">User</th>
                    <th className="text-left p-3 font-medium">Plan</th>
                    <th className="text-left p-3 font-medium">Status</th>
                    <th className="text-left p-3 font-medium">Started</th>
                    <th className="text-left p-3 font-medium">Expires</th>
                    <th className="text-left p-3 font-medium">Last Payment</th>
                  </tr>
                </thead>
                <tbody>
                  {subscriptions.map((sub) => (
                    <tr key={sub.id} className="border-b hover:bg-muted/30">
                      <td className="p-3">
                        <p className="font-medium">{sub.user.name ?? "—"}</p>
                        <p className="text-xs text-muted-foreground">{sub.user.email}</p>
                      </td>
                      <td className="p-3">
                        <p className="font-medium">{sub.plan.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {formatCurrency(sub.plan.priceInr)}
                        </p>
                      </td>
                      <td className="p-3">
                        <Badge
                          variant={
                            sub.status === "ACTIVE"
                              ? "success"
                              : sub.status === "CANCELLED"
                              ? "destructive"
                              : "default"
                          }
                          className="text-xs"
                        >
                          {sub.status.replace(/_/g, " ")}
                        </Badge>
                      </td>
                      <td className="p-3 text-xs text-muted-foreground">
                        {sub.startDate ? formatDate(sub.startDate) : "—"}
                      </td>
                      <td className="p-3 text-xs text-muted-foreground">
                        {sub.endDate ? formatDate(sub.endDate) : "—"}
                      </td>
                      <td className="p-3 text-xs text-muted-foreground">
                        {sub.payments[0]
                          ? formatCurrency(sub.payments[0].amountInr)
                          : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Payments table */}
      {tab === "payments" && (
        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="text-left p-3 font-medium">User</th>
                    <th className="text-left p-3 font-medium">Amount</th>
                    <th className="text-left p-3 font-medium">Status</th>
                    <th className="text-left p-3 font-medium">Provider</th>
                    <th className="text-left p-3 font-medium">Date</th>
                    <th className="text-left p-3 font-medium">Plan</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.map((pmt) => (
                    <tr key={pmt.id} className="border-b hover:bg-muted/30">
                      <td className="p-3">
                        <p className="font-medium">{pmt.user.name ?? "—"}</p>
                        <p className="text-xs text-muted-foreground">{pmt.user.email}</p>
                      </td>
                      <td className="p-3 font-medium">
                        {formatCurrency(pmt.amountInr)}
                      </td>
                      <td className="p-3">
                        <Badge
                          variant={
                            pmt.status === "COMPLETED"
                              ? "success"
                              : pmt.status === "FAILED"
                              ? "destructive"
                              : pmt.status === "REFUNDED"
                              ? "warning"
                              : "default"
                          }
                          className="text-xs"
                        >
                          {pmt.status}
                        </Badge>
                      </td>
                      <td className="p-3 text-xs text-muted-foreground capitalize">
                        {pmt.provider}
                        {pmt.providerRef && (
                          <span className="font-mono block text-xs">{pmt.providerRef.slice(0, 12)}…</span>
                        )}
                      </td>
                      <td className="p-3 text-xs text-muted-foreground">
                        {pmt.paidAt ? formatDate(pmt.paidAt) : formatDate(pmt.createdAt)}
                      </td>
                      <td className="p-3 text-xs text-muted-foreground">
                        {pmt.subscription?.plan.name ?? "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            Page {page} of {totalPages}
          </p>
          <div className="flex gap-2">
            {page > 1 && (
              <Button variant="outline" size="sm" asChild>
                <Link href={`?tab=${tab}&page=${page - 1}`}>Previous</Link>
              </Button>
            )}
            {page < totalPages && (
              <Button variant="outline" size="sm" asChild>
                <Link href={`?tab=${tab}&page=${page + 1}`}>Next</Link>
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
