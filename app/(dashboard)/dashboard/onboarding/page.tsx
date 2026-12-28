"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { User, Users, Briefcase, ChevronRight, CheckCircle2 } from "lucide-react";

const STEPS = [
  {
    id: 1,
    icon: <User className="h-6 w-6 text-brand-600" />,
    title: "Create your matrimonial profile",
    description: "Add your personal details, education, and what you're looking for in a match.",
    href: "/dashboard/profile/create",
    cta: "Create Profile",
  },
  {
    id: 2,
    icon: <CheckCircle2 className="h-6 w-6 text-green-600" />,
    title: "Give consent to publish",
    description: "Review your profile and consent to publishing it so others can find you.",
    href: "/dashboard/profile",
    cta: "Review & Publish",
  },
  {
    id: 3,
    icon: <Users className="h-6 w-6 text-blue-600" />,
    title: "Discover matches",
    description: "Browse profiles matched to your preferences, or let the platform suggest matches.",
    href: "/dashboard/matches",
    cta: "Find Matches",
  },
];

export default function OnboardingPage() {
  const { data: session } = useSession();
  const router = useRouter();

  const name = session?.user?.name?.split(" ")[0] ?? "there";

  return (
    <div className="max-w-2xl">
      <div className="mb-8">
        <h1 className="text-2xl font-bold">Welcome, {name}!</h1>
        <p className="text-muted-foreground mt-2">
          You're just a few steps away from connecting with potential life partners. Here's how to get started:
        </p>
      </div>

      <div className="space-y-4">
        {STEPS.map((step, idx) => (
          <Card key={step.id} className="hover:border-brand-300 transition-colors">
            <CardContent className="p-5">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 h-10 w-10 rounded-full bg-muted flex items-center justify-center">
                  {step.icon}
                </div>
                <div className="flex-1">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-medium text-muted-foreground">Step {step.id}</span>
                      </div>
                      <h3 className="font-semibold mt-0.5">{step.title}</h3>
                      <p className="text-sm text-muted-foreground mt-1">{step.description}</p>
                    </div>
                    <Button variant={idx === 0 ? "brand" : "outline"} size="sm" asChild className="flex-shrink-0">
                      <Link href={step.href}>
                        {step.cta} <ChevronRight className="h-3 w-3 ml-1" />
                      </Link>
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="mt-8 p-4 rounded-lg bg-muted text-sm text-muted-foreground">
        <p className="font-medium text-foreground mb-1">About your privacy</p>
        <p>
          Your profile is never shown to other users until <strong>you</strong> explicitly give consent.
          You remain in control at all times — you can unpublish your profile, revoke access, and manage who can contact you.
        </p>
      </div>

      <div className="mt-6 text-center">
        <Button variant="ghost" asChild>
          <Link href="/dashboard">Skip for now — go to dashboard</Link>
        </Button>
      </div>
    </div>
  );
}
