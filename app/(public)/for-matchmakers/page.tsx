import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Award, Users, Layers, Shield, CheckCircle2, ArrowRight,
  ClipboardList, Heart, Star, TrendingUp, Lock, FileText
} from "lucide-react";

export const metadata = {
  title: "For Matchmakers — Rishta",
  description: "Run a professional matchmaking practice with Rishta. Manage multiple clients, collaborate with other matchmakers, and track your introductions — all with the candidate's consent at the centre.",
};

export default function ForMatchmakersPage() {
  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-brand-50 via-background to-background py-20 sm:py-28">
        <div className="container max-w-5xl">
          <div className="text-center space-y-6">
            <Badge variant="brand" className="text-xs px-3 py-1">
              Professional Matchmaker Programme
            </Badge>
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight leading-tight">
              A platform built for<br />
              <span className="text-brand-600">professional matchmakers.</span>
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Rishta gives independent matchmakers the tools to run a professional practice —
              with a structured client roster, granular permissions, private notes, and
              cross-matchmaker collaboration.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button size="xl" variant="brand" asChild>
                <Link href="/register">
                  Register as a Matchmaker <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button size="xl" variant="outline" asChild>
                <Link href="/how-it-works">How It Works</Link>
              </Button>
            </div>
          </div>
        </div>
        <div className="absolute top-20 left-10 w-32 h-32 bg-brand-100 rounded-full blur-3xl opacity-40 -z-10" />
        <div className="absolute bottom-10 right-10 w-48 h-48 bg-brand-200 rounded-full blur-3xl opacity-30 -z-10" />
      </section>

      {/* Key differentiators */}
      <section className="border-y bg-muted/30 py-8">
        <div className="container">
          <div className="flex flex-wrap justify-center gap-8 md:gap-16 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-brand-600" />
              <span>Consent-based client management</span>
            </div>
            <div className="flex items-center gap-2">
              <Lock className="h-4 w-4 text-brand-600" />
              <span>Private notes only you can see</span>
            </div>
            <div className="flex items-center gap-2">
              <Layers className="h-4 w-4 text-brand-600" />
              <span>Collaborate with other matchmakers</span>
            </div>
            <div className="flex items-center gap-2">
              <Heart className="h-4 w-4 text-brand-600 fill-brand-600" />
              <span>Track every introduction pipeline</span>
            </div>
          </div>
        </div>
      </section>

      {/* How it works for matchmakers */}
      <section className="py-20">
        <div className="container max-w-5xl">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold tracking-tight">How Rishta works for you</h2>
            <p className="mt-3 text-muted-foreground text-lg max-w-2xl mx-auto">
              A professional workflow from client onboarding to successful introduction.
            </p>
          </div>
          <div className="grid md:grid-cols-4 gap-6">
            {[
              {
                step: "01",
                icon: <Users className="h-6 w-6 text-brand-600" />,
                title: "Register as a matchmaker",
                description: "Create your matchmaker account and submit your profile for verification by the platform."
              },
              {
                step: "02",
                icon: <ClipboardList className="h-6 w-6 text-brand-600" />,
                title: "Get invited by clients",
                description: "Clients invite you to manage their profiles. They grant you specific, revocable permissions — you manage, they own."
              },
              {
                step: "03",
                icon: <Heart className="h-6 w-6 text-brand-600 fill-brand-600" />,
                title: "Discover and introduce",
                description: "Use the discovery tools to find compatible profiles. Initiate introductions — both parties must consent before contact is shared."
              },
              {
                step: "04",
                icon: <TrendingUp className="h-6 w-6 text-brand-600" />,
                title: "Build your reputation",
                description: "Track your introduction pipeline, collaborate with other verified matchmakers, and grow a verifiable professional practice."
              }
            ].map((item) => (
              <div key={item.step} className="relative p-6 rounded-xl border bg-card">
                <div className="text-5xl font-bold text-brand-100 absolute top-4 right-4 leading-none">
                  {item.step}
                </div>
                <div className="mb-4">{item.icon}</div>
                <h3 className="font-semibold mb-2">{item.title}</h3>
                <p className="text-sm text-muted-foreground">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 bg-muted/30">
        <div className="container max-w-5xl">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold tracking-tight">Everything you need to run your practice</h2>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            {[
              {
                icon: <Users className="h-5 w-5 text-brand-600" />,
                title: "Client Roster",
                description: "Manage all your clients in one place. See their profile status, what permissions they've granted, and when profiles were last updated."
              },
              {
                icon: <FileText className="h-5 w-5 text-brand-600" />,
                title: "Private Notes",
                description: "Write detailed notes about each client. Notes are entirely private — candidates and their families cannot see them. No data exposure risk."
              },
              {
                icon: <Shield className="h-5 w-5 text-brand-600" />,
                title: "Granular Permissions",
                description: "Clients decide exactly what you can do — view preferences, suggest matches, initiate introductions, or manage the full profile. All permissions are revocable."
              },
              {
                icon: <Layers className="h-5 w-5 text-brand-600" />,
                title: "Matchmaker Collaboration",
                description: "Connect with other verified matchmakers on the platform. Send and receive collaboration requests when you have complementary clients."
              },
              {
                icon: <Heart className="h-5 w-5 text-brand-600" />,
                title: "Introduction Pipeline",
                description: "Every introduction you initiate follows a structured consent flow. Track its status from initiation through to contact sharing."
              },
              {
                icon: <Award className="h-5 w-5 text-brand-600" />,
                title: "Verified Status",
                description: "Platform verification adds credibility to your profile and signals to clients that you are a trusted practitioner in the Rishta network."
              }
            ].map((feature) => (
              <div key={feature.title} className="p-6 rounded-xl border bg-card flex gap-4">
                <div className="w-10 h-10 bg-brand-100 rounded-lg flex items-center justify-center shrink-0">
                  {feature.icon}
                </div>
                <div>
                  <h3 className="font-semibold mb-1">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground">{feature.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Principles */}
      <section className="py-20">
        <div className="container max-w-4xl">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 text-brand-600">
                <Star className="h-5 w-5" />
                <span className="text-sm font-semibold uppercase tracking-wide">Our Approach</span>
              </div>
              <h2 className="text-3xl font-bold tracking-tight">
                Matchmakers manage. Candidates own.
              </h2>
              <p className="text-muted-foreground">
                Rishta is built on a core principle: a matchmaker is a trusted agent working
                on behalf of a candidate — not an owner of that candidate's data or story.
                This protects both you and your clients.
              </p>
              <ul className="space-y-3">
                {[
                  "Client retains full ownership of their profile",
                  "Permissions are explicitly granted and always revocable",
                  "Your notes are never visible to candidates or other matchmakers",
                  "Every permission change is logged in the audit trail",
                  "Contact details shared only with mutual consent",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2 text-sm">
                    <CheckCircle2 className="h-4 w-4 text-brand-600 mt-0.5 shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="bg-gradient-to-br from-brand-50 to-brand-100 rounded-2xl p-8 space-y-4">
              <div className="text-brand-800 font-semibold text-sm uppercase tracking-wide mb-4">
                Matchmaker Dashboard includes
              </div>
              {[
                { icon: <Users className="h-4 w-4" />, text: "Client profile overview" },
                { icon: <FileText className="h-4 w-4" />, text: "Private notes per client" },
                { icon: <Heart className="h-4 w-4" />, text: "Introduction management" },
                { icon: <Layers className="h-4 w-4" />, text: "Collaboration requests" },
                { icon: <Shield className="h-4 w-4" />, text: "Permission audit trail" },
                { icon: <TrendingUp className="h-4 w-4" />, text: "Verification status" },
              ].map((item) => (
                <div key={item.text} className="flex items-center gap-3 text-brand-800 text-sm">
                  <div className="w-7 h-7 bg-brand-200 rounded-md flex items-center justify-center shrink-0">
                    {item.icon}
                  </div>
                  {item.text}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-brand-700 text-white">
        <div className="container max-w-3xl text-center space-y-6">
          <h2 className="text-3xl font-bold">Ready to bring your practice online?</h2>
          <p className="text-brand-200">
            Register as a matchmaker and join a network that respects the craft of matchmaking
            while protecting your clients' privacy and consent.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button size="xl" className="bg-white text-brand-700 hover:bg-brand-50" asChild>
              <Link href="/register">
                Register as Matchmaker <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button size="xl" variant="ghost" className="text-white hover:bg-brand-600 border border-brand-500" asChild>
              <Link href="/pricing">View Pricing</Link>
            </Button>
          </div>
          <p className="text-xs text-brand-300">
            Select "Professional Matchmaker" during registration.
            Verification is required before managing client profiles.
          </p>
        </div>
      </section>
    </div>
  );
}
