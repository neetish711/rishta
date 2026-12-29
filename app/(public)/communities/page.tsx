import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Users, MapPin, Globe, Shield, CheckCircle2, ArrowRight,
  Heart, Lock, Star, Building2
} from "lucide-react";

export const metadata = {
  title: "Communities — Rishta",
  description: "Community-governed matrimonial programmes on Rishta. Connect with families from your region, backed by community leaders you trust.",
};

export default function CommunitiesPage() {
  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-brand-50 via-background to-background py-20 sm:py-28">
        <div className="container max-w-5xl">
          <div className="text-center space-y-6">
            <Badge variant="brand" className="text-xs px-3 py-1">
              Himachali Community — Launching 2026
            </Badge>
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight leading-tight">
              Matchmaking that starts<br />
              <span className="text-brand-600">within your community.</span>
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Rishta is built around communities — not in spite of them. Community
              administrators run their own matchmaking programmes, govern membership,
              and set rules that reflect their own values.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button size="xl" variant="brand" asChild>
                <Link href="/register">
                  Join Your Community <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button size="xl" variant="outline" asChild>
                <Link href="/contact">Contact Us About Your Community</Link>
              </Button>
            </div>
          </div>
        </div>
        <div className="absolute top-20 left-10 w-32 h-32 bg-brand-100 rounded-full blur-3xl opacity-40 -z-10" />
        <div className="absolute bottom-10 right-10 w-48 h-48 bg-brand-200 rounded-full blur-3xl opacity-30 -z-10" />
      </section>

      {/* Himachali launch notice */}
      <section className="border-y bg-brand-50 py-6">
        <div className="container max-w-4xl">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 bg-brand-200 rounded-lg flex items-center justify-center shrink-0 mt-0.5">
              <MapPin className="h-5 w-5 text-brand-700" />
            </div>
            <div>
              <p className="font-semibold text-brand-800">Starting with Himachali communities</p>
              <p className="text-sm text-brand-700 mt-1">
                Our first programme serves Himachali families across India and the diaspora.
                The platform is designed from the ground up to support multiple communities —
                expansion to other regions is planned after the initial launch.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How community model works */}
      <section className="py-20">
        <div className="container max-w-5xl">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold tracking-tight">How the community model works</h2>
            <p className="mt-3 text-muted-foreground text-lg max-w-2xl mx-auto">
              Communities are not just categories — they are governed spaces with their own administrators.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                step: "01",
                icon: <Building2 className="h-6 w-6 text-brand-600" />,
                title: "Community governance",
                description: "Each community has its own administrators who approve membership, set profile visibility rules, and manage the community programme."
              },
              {
                step: "02",
                icon: <Users className="h-6 w-6 text-brand-600" />,
                title: "Membership approval",
                description: "Community members join by application. Administrators review and approve membership requests, ensuring the community remains trusted."
              },
              {
                step: "03",
                icon: <Heart className="h-6 w-6 text-brand-600 fill-brand-600" />,
                title: "Community discovery",
                description: "Members can discover other members within the community, in addition to the wider platform. Privacy settings remain fully in the individual's control."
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

      {/* Benefits for community members */}
      <section className="py-20 bg-muted/30">
        <div className="container max-w-5xl">
          <div className="grid md:grid-cols-2 gap-12 items-start">
            {/* For members */}
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 text-brand-600">
                <Users className="h-5 w-5" />
                <span className="text-sm font-semibold uppercase tracking-wide">For Members</span>
              </div>
              <h2 className="text-2xl font-bold tracking-tight">
                Your community, your rules.
              </h2>
              <p className="text-muted-foreground">
                Being part of a community on Rishta means your profile can be found by families
                within your community — with the same privacy controls you have across the platform.
              </p>
              <ul className="space-y-3">
                {[
                  "Browse profiles within your community",
                  "Community-verified membership signals trust",
                  "Contact details still require mutual consent",
                  "Your privacy settings always apply",
                  "Leave any community at any time",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2 text-sm">
                    <CheckCircle2 className="h-4 w-4 text-brand-600 mt-0.5 shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
              <Button variant="brand" asChild>
                <Link href="/register">
                  Create Your Profile <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>

            {/* For administrators */}
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 text-brand-600">
                <Shield className="h-5 w-5" />
                <span className="text-sm font-semibold uppercase tracking-wide">For Community Administrators</span>
              </div>
              <h2 className="text-2xl font-bold tracking-tight">
                Run your programme on your terms.
              </h2>
              <p className="text-muted-foreground">
                Rishta provides the infrastructure. You bring the community knowledge, the trust,
                and the governance. We configure the platform to reflect your programme's rules.
              </p>
              <ul className="space-y-3">
                {[
                  "Approve and manage community membership",
                  "Configure community-specific visibility rules",
                  "Moderate profiles within your community",
                  "Work alongside verified matchmakers",
                  "Dedicated community administrator tools",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2 text-sm">
                    <CheckCircle2 className="h-4 w-4 text-brand-600 mt-0.5 shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
              <Button variant="brand-outline" asChild>
                <Link href="/contact">Get in Touch</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Platform principles */}
      <section className="py-20">
        <div className="container max-w-4xl">
          <div className="bg-gradient-to-br from-brand-50 to-brand-100 rounded-2xl p-8 md:p-12">
            <div className="text-center mb-10">
              <h2 className="text-2xl font-bold">Community values built into the platform</h2>
            </div>
            <div className="grid md:grid-cols-3 gap-6">
              {[
                {
                  icon: <Lock className="h-5 w-5 text-brand-700" />,
                  title: "Privacy stays with the individual",
                  description: "Community membership does not override personal privacy settings. Members control what the community sees."
                },
                {
                  icon: <Star className="h-5 w-5 text-brand-700" />,
                  title: "Trust through verification",
                  description: "Community membership signals real community affiliation — not just a self-declared label."
                },
                {
                  icon: <Globe className="h-5 w-5 text-brand-700" />,
                  title: "Designed to expand",
                  description: "Built for multiple communities from day one. Each community gets its own space while sharing the same platform infrastructure."
                }
              ].map((item) => (
                <div key={item.title} className="text-center space-y-3">
                  <div className="w-10 h-10 bg-brand-200 rounded-lg flex items-center justify-center mx-auto">
                    {item.icon}
                  </div>
                  <h3 className="font-semibold text-brand-900">{item.title}</h3>
                  <p className="text-sm text-brand-800">{item.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-brand-700 text-white">
        <div className="container max-w-3xl text-center space-y-6">
          <h2 className="text-3xl font-bold">Ready to join your community?</h2>
          <p className="text-brand-200">
            Register on Rishta, create your profile, and request membership in your community.
            Your profile is yours — the community adds trust and connection.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button size="xl" className="bg-white text-brand-700 hover:bg-brand-50" asChild>
              <Link href="/register">
                Get Started — It&apos;s Free <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button size="xl" variant="ghost" className="text-white hover:bg-brand-600 border border-brand-500" asChild>
              <Link href="/contact">Contact Us</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
