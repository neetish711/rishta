import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Crown, Zap, Star } from "lucide-react";
import { formatDate } from "@/lib/utils";

export const metadata = { title: "Subscription — Rishta" };

const PLANS = [
  {
    id: "FREE",
    name: "Basic",
    price: "Free",
    icon: Star,
    features: [
      "Browse limited profiles",
      "1 introduction request per month",
      "Basic filters",
      "Community access",
    ],
  },
  {
    id: "PREMIUM",
    name: "Premium",
    price: "₹499 / month",
    icon: Zap,
    popular: true,
    features: [
      "Unlimited profile browsing",
      "10 introduction requests per month",
      "Advanced filters",
      "Priority matching",
      "Chat with connections",
      "Photo verification badge",
    ],
  },
  {
    id: "MATCHMAKER",
    name: "Matchmaker Pro",
    price: "₹1,499 / month",
    icon: Crown,
    features: [
      "Everything in Premium",
      "Dedicated matchmaker access",
      "Background verification",
      "Personalised recommendations",
      "Direct phone support",
    ],
  },
];

export default async function SubscriptionPage() {
  const session = await auth();
  if (!session) redirect("/login");

  const subscription = await db.subscription.findFirst({
    where: { userId: session.user.id, status: "ACTIVE" },
    orderBy: { createdAt: "desc" },
  });

  const currentPlanId = subscription?.planId ?? "FREE";

  return (
    <div className="max-w-4xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Subscription</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Manage your plan to unlock more features and connections.
        </p>
      </div>

      {subscription && (
        <Card className="border-brand-200 bg-brand-50/50">
          <CardContent className="p-4 flex items-center justify-between gap-4">
            <div>
              <p className="font-semibold">Current Plan: {subscription.planId}</p>
              <p className="text-xs text-muted-foreground">
                Status: <span className="capitalize">{subscription.status.toLowerCase()}</span>
                {subscription.endDate && (
                  <> · Renews {formatDate(subscription.endDate)}</>
                )}
              </p>
            </div>
            <Badge variant="brand">Active</Badge>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4 md:grid-cols-3">
        {PLANS.map((plan) => {
          const Icon = plan.icon;
          const isCurrent = currentPlanId === plan.id;
          return (
            <Card
              key={plan.id}
              className={`relative ${plan.popular ? "border-brand-400 shadow-brand-100 shadow-lg" : ""} ${isCurrent ? "bg-brand-50/30" : ""}`}
            >
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <Badge variant="brand" className="text-xs">Most Popular</Badge>
                </div>
              )}
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-base">
                  <Icon className="h-5 w-5 text-brand-600" />
                  {plan.name}
                </CardTitle>
                <CardDescription className="text-xl font-bold text-foreground">
                  {plan.price}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <ul className="space-y-2">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-sm">
                      <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>
                {isCurrent ? (
                  <Button variant="outline" className="w-full" disabled>
                    Current Plan
                  </Button>
                ) : (
                  <Button variant={plan.popular ? "brand" : "outline"} className="w-full" disabled>
                    {plan.id === "FREE" ? "Downgrade" : "Upgrade"} (Coming Soon)
                  </Button>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card>
        <CardContent className="p-4">
          <p className="text-xs text-muted-foreground">
            <strong>Note:</strong> Online payments are not yet enabled. To upgrade your plan, please contact our support team.
            Payment integration is planned for a future release. We comply with RBI payment processing guidelines and will
            use secure PCI-DSS compliant payment processors when this feature launches.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
