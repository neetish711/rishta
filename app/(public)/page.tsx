import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Heart, Shield, Users, Award, ArrowRight, CheckCircle2,
  UserCheck, Star, Layers, Lock
} from "lucide-react";

export default function HomePage() {
  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-brand-50 via-background to-background py-20 sm:py-28">
        <div className="container max-w-5xl">
          <div className="text-center space-y-6 animate-fade-in">
            <Badge variant="brand" className="text-xs px-3 py-1">
              Himachali Community — Launching 2026
            </Badge>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-foreground leading-tight">
              Trusted matchmaking.<br />
              <span className="text-brand-600">Connected families.</span><br />
              Empowered matchmakers.
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              A consent-first matrimonial platform where you control your profile,
              your privacy, and who helps you in your search. For individuals,
              families, and professional matchmakers.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button size="xl" variant="brand" asChild>
                <Link href="/register">
                  Create Your Profile <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button size="xl" variant="outline" asChild>
                <Link href="/for-matchmakers">
                  For Matchmakers
                </Link>
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              Free to register. No profile published without your consent.
            </p>
          </div>
        </div>
        {/* Decorative elements */}
        <div className="absolute top-20 left-10 w-32 h-32 bg-brand-100 rounded-full blur-3xl opacity-40 -z-10" />
        <div className="absolute bottom-10 right-10 w-48 h-48 bg-brand-200 rounded-full blur-3xl opacity-30 -z-10" />
      </section>

      {/* Trust signals */}
      <section className="border-y bg-muted/30 py-8">
        <div className="container">
          <div className="flex flex-wrap justify-center gap-8 md:gap-16 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-brand-600" />
              <span>Consent before publication</span>
            </div>
            <div className="flex items-center gap-2">
              <Lock className="h-4 w-4 text-brand-600" />
              <span>Privacy-first by design</span>
            </div>
            <div className="flex items-center gap-2">
              <UserCheck className="h-4 w-4 text-brand-600" />
              <span>Verified matchmakers</span>
            </div>
            <div className="flex items-center gap-2">
              <Heart className="h-4 w-4 text-brand-600 fill-brand-600" />
              <span>Himachali community focus</span>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20">
        <div className="container max-w-5xl">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold tracking-tight">How Rishta works</h2>
            <p className="mt-3 text-muted-foreground text-lg">
              A platform built around relationships — human and digital.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                step: "01",
                icon: <Users className="h-6 w-6 text-brand-600" />,
                title: "Create your profile",
                description: "Register and build your matrimonial profile at your own pace. Your profile is in draft until you explicitly give consent to publish it."
              },
              {
                step: "02",
                icon: <Award className="h-6 w-6 text-brand-600" />,
                title: "Connect with matchmakers",
                description: "Invite a professional matchmaker to manage your search. Grant them specific, revocable permissions. Keep full ownership of your profile."
              },
              {
                step: "03",
                icon: <Heart className="h-6 w-6 text-brand-600 fill-brand-600" />,
                title: "Get introduced",
                description: "Discover compatible matches through our rule-based system. Every introduction requires mutual consent before contact is shared."
              }
            ].map((item) => (
              <div key={item.step} className="relative p-6 rounded-xl border bg-card">
                <div className="text-5xl font-bold text-brand-100 absolute top-4 right-4 leading-none">
                  {item.step}
                </div>
                <div className="mb-4">{item.icon}</div>
                <h3 className="font-semibold text-lg mb-2">{item.title}</h3>
                <p className="text-sm text-muted-foreground">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Three audiences */}
      <section className="py-20 bg-muted/30">
        <div className="container max-w-5xl">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold tracking-tight">Built for everyone in the journey</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {/* Individuals */}
            <div className="bg-card rounded-xl border p-6 space-y-4">
              <div className="w-10 h-10 bg-brand-100 rounded-lg flex items-center justify-center">
                <User className="h-5 w-5 text-brand-600" />
              </div>
              <h3 className="font-semibold text-lg">Individuals & Families</h3>
              <ul className="space-y-2">
                {[
                  "Full control over your profile and privacy",
                  "Decide who can manage your search",
                  "Consent-required introductions",
                  "Contact details never exposed by default",
                  "Multiple family members can help",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2 text-sm text-muted-foreground">
                    <CheckCircle2 className="h-4 w-4 text-green-600 mt-0.5 shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
              <Button variant="outline" size="sm" asChild className="w-full">
                <Link href="/register">Create Profile</Link>
              </Button>
            </div>

            {/* Matchmakers */}
            <div className="bg-card rounded-xl border-2 border-brand-200 p-6 space-y-4 relative">
              <Badge variant="brand" className="absolute -top-3 left-6 text-xs">Most popular</Badge>
              <div className="w-10 h-10 bg-brand-200 rounded-lg flex items-center justify-center">
                <Award className="h-5 w-5 text-brand-700" />
              </div>
              <h3 className="font-semibold text-lg">Professional Matchmakers</h3>
              <ul className="space-y-2">
                {[
                  "Manage multiple client profiles professionally",
                  "Discovery tools for compatible candidates",
                  "Collaborate with other matchmakers",
                  "Track introduction pipelines",
                  "Build a verifiable professional reputation",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2 text-sm text-muted-foreground">
                    <CheckCircle2 className="h-4 w-4 text-green-600 mt-0.5 shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
              <Button variant="brand" size="sm" asChild className="w-full">
                <Link href="/for-matchmakers">Learn More</Link>
              </Button>
            </div>

            {/* Communities */}
            <div className="bg-card rounded-xl border p-6 space-y-4">
              <div className="w-10 h-10 bg-brand-100 rounded-lg flex items-center justify-center">
                <Layers className="h-5 w-5 text-brand-600" />
              </div>
              <h3 className="font-semibold text-lg">Communities</h3>
              <ul className="space-y-2">
                {[
                  "Community-governed matchmaking programmes",
                  "Membership verification and approval",
                  "Community-specific discovery and rules",
                  "Endorsed by trusted community leaders",
                  "Multi-community expansion roadmap",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2 text-sm text-muted-foreground">
                    <CheckCircle2 className="h-4 w-4 text-green-600 mt-0.5 shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
              <Button variant="outline" size="sm" asChild className="w-full">
                <Link href="/communities">Explore Communities</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Privacy section */}
      <section className="py-20">
        <div className="container max-w-4xl">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 text-brand-600">
                <Shield className="h-5 w-5" />
                <span className="text-sm font-semibold uppercase tracking-wide">Privacy First</span>
              </div>
              <h2 className="text-3xl font-bold tracking-tight">
                Your data, your consent, your control.
              </h2>
              <p className="text-muted-foreground">
                Unlike most matrimonial platforms, we have built consent into the architecture —
                not bolted it on as an afterthought. No profile is published without your explicit
                agreement. No contact information is shared without mutual consent.
              </p>
              <ul className="space-y-3">
                {[
                  "Profile not visible until you actively consent to publish",
                  "Matchmakers can only do what you authorise them to",
                  "You can revoke any permission at any time",
                  "Every permission change is recorded in your audit log",
                  "Your phone and email are hidden by default",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2 text-sm">
                    <CheckCircle2 className="h-4 w-4 text-brand-600 mt-0.5 shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
              <Button variant="brand-outline" asChild>
                <Link href="/privacy">Read our Privacy Policy</Link>
              </Button>
            </div>
            <div className="bg-gradient-to-br from-brand-50 to-brand-100 rounded-2xl p-8 space-y-4">
              <div className="text-brand-800 font-semibold text-sm uppercase tracking-wide">Platform principles</div>
              {[
                { icon: <Shield className="h-4 w-4" />, text: "Consent before publication" },
                { icon: <UserCheck className="h-4 w-4" />, text: "Matchmakers manage, candidates own" },
                { icon: <Lock className="h-4 w-4" />, text: "Sensitive data not exposed by default" },
                { icon: <Star className="h-4 w-4" />, text: "Every introduction is traceable" },
                { icon: <Users className="h-4 w-4" />, text: "One account, multiple roles" },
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
          <h2 className="text-3xl font-bold">Ready to start your search?</h2>
          <p className="text-brand-200">
            Join the platform that respects your privacy, empowers your matchmaker,
            and puts your community at the centre.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button size="xl" className="bg-white text-brand-700 hover:bg-brand-50" asChild>
              <Link href="/register">
                Get Started — It&apos;s Free <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button size="xl" variant="ghost" className="text-white hover:bg-brand-600 border border-brand-500" asChild>
              <Link href="/how-it-works">Learn More</Link>
            </Button>
          </div>
          <p className="text-xs text-brand-300">
            Pre-launch pilot. No real payments processed.
            Deployment-ready for production with full configuration.
          </p>
        </div>
      </section>
    </div>
  );
}

function User({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
    </svg>
  );
}
