export const dynamic = "force-dynamic";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Check } from "lucide-react";
import { db } from "@/lib/db";

const PLAN_META: Record<string, { description: string; features: string[] }> = {
  FREE: {
    description: "Get started, no payment required",
    features: ["Create your profile", "Browse limited profiles", "Send 3 interests/month", "Basic match suggestions"],
  },
  INDIVIDUAL_BASIC: {
    description: "For individuals serious about finding a match",
    features: [
      "Full profile visibility",
      "Unlimited browsing",
      "20 introductions per term",
      "Contact details on acceptance",
      "Profile highlighted in results",
    ],
  },
  INDIVIDUAL_PREMIUM: {
    description: "Full-featured annual plan",
    features: [
      "Everything in Basic",
      "100 introductions per year",
      "Priority in search results",
      "Profile verified badge",
      "Dedicated support",
    ],
  },
  MATCHMAKER_BASIC: {
    description: "For professional matchmakers",
    features: [
      "Manage up to 10 profiles",
      "Professional matchmaker badge",
      "Client management dashboard",
      "Collaboration with other matchmakers",
    ],
  },
  MATCHMAKER_PRO: {
    description: "For high-volume matchmakers",
    features: [
      "Unlimited profile management",
      "Priority listing",
      "Unlimited collaborations",
      "Advanced analytics (coming soon)",
    ],
  },
};

export default async function PricingPage() {
  const plans = await db.plan.findMany({
    where: { isActive: true },
    orderBy: { priceInr: "asc" },
  });

  return (
    <div className="container-narrow py-16">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold">Simple, Transparent Pricing</h1>
        <p className="text-muted-foreground mt-4 max-w-xl mx-auto">
          Choose the plan that suits you. All plans include privacy controls and consent management.
          No surprises.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-3 lg:grid-cols-5">
        {plans.map((plan) => {
          const meta = PLAN_META[plan.type] ?? { description: "", features: [] };
          const isPopular = plan.type === "INDIVIDUAL_BASIC";
          const isFree = plan.priceInr === 0;
          const priceRs = Math.round(plan.priceInr / 100);

          return (
            <Card
              key={plan.id}
              className={`relative flex flex-col ${isPopular ? "border-brand-500 shadow-lg" : ""}`}
            >
              {isPopular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <Badge variant="brand" className="text-xs">Most Popular</Badge>
                </div>
              )}
              <CardHeader className="pb-3">
                <CardTitle className="text-base">{plan.name}</CardTitle>
                <CardDescription className="text-xs">{meta.description}</CardDescription>
                <div className="mt-3">
                  {isFree ? (
                    <span className="text-2xl font-bold">Free</span>
                  ) : (
                    <>
                      <span className="text-2xl font-bold">₹{priceRs}</span>
                      <span className="text-muted-foreground text-xs">/{plan.durationDays === 365 ? "year" : "term"}</span>
                    </>
                  )}
                </div>
              </CardHeader>
              <CardContent className="flex-1 flex flex-col">
                <ul className="space-y-2 flex-1 mb-6">
                  {meta.features.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-xs">
                      <Check className="h-3 w-3 text-green-500 mt-0.5 flex-shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>
                <Button
                  variant={isPopular ? "brand" : "outline"}
                  className="w-full"
                  size="sm"
                  asChild
                >
                  <Link href="/register">
                    {isFree ? "Get Started Free" : "Start Free Trial"}
                  </Link>
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="mt-12 text-center text-sm text-muted-foreground">
        <p>
          Payments are processed securely. No credit card required for the free plan.{" "}
          <strong>Note:</strong> Payment processing is in demo mode during the beta period.
        </p>
        <p className="mt-2">
          For community or bulk plans,{" "}
          <Link href="/contact" className="text-brand-600 hover:underline">
            contact us
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
