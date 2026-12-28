import Link from "next/link";
import { Button } from "@/components/ui/button";
import { UserPlus, FileText, Search, Heart, MessageSquare, CheckCircle2 } from "lucide-react";

const STEPS_INDIVIDUAL = [
  {
    icon: <UserPlus className="h-6 w-6" />,
    title: "Create an account",
    desc: "Register with your name, email, and choose your role. No payment required to get started.",
  },
  {
    icon: <FileText className="h-6 w-6" />,
    title: "Build your profile",
    desc: "Complete your matrimonial profile with personal, educational, and family details.",
  },
  {
    icon: <CheckCircle2 className="h-6 w-6" />,
    title: "Give consent to publish",
    desc: "Review your profile and explicitly consent to it being visible to other members. You remain in control.",
  },
  {
    icon: <Search className="h-6 w-6" />,
    title: "Discover matches",
    desc: "Browse personalised match suggestions or search with filters. Scores show how well profiles align.",
  },
  {
    icon: <Heart className="h-6 w-6" />,
    title: "Send an introduction",
    desc: "Request an introduction to profiles you're interested in. The other person must accept.",
  },
  {
    icon: <MessageSquare className="h-6 w-6" />,
    title: "Connect",
    desc: "Once an introduction is accepted, contact details are shared and you can connect directly.",
  },
];

const STEPS_MATCHMAKER = [
  {
    icon: <UserPlus className="h-6 w-6" />,
    title: "Register as a matchmaker",
    desc: "Create an account and select the Matchmaker role. Your profile will be reviewed.",
  },
  {
    icon: <FileText className="h-6 w-6" />,
    title: "Get invited by clients",
    desc: "Clients invite you to manage their profile and grant you specific permissions.",
  },
  {
    icon: <Search className="h-6 w-6" />,
    title: "Find matches for clients",
    desc: "Browse profiles on behalf of your clients using the permissions they've granted you.",
  },
  {
    icon: <Heart className="h-6 w-6" />,
    title: "Facilitate introductions",
    desc: "With the right permissions, send introduction requests on a client's behalf.",
  },
];

export default function HowItWorksPage() {
  return (
    <div className="container-narrow py-16 space-y-16">
      <div className="text-center">
        <h1 className="text-4xl font-bold">How Rishta Works</h1>
        <p className="text-muted-foreground mt-4 max-w-xl mx-auto">
          A privacy-first platform built around consent, community, and meaningful connections.
        </p>
      </div>

      {/* For Individuals */}
      <section>
        <h2 className="text-2xl font-bold mb-8 text-center">For Individuals &amp; Families</h2>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {STEPS_INDIVIDUAL.map((step, i) => (
            <div key={step.title} className="flex gap-4">
              <div className="flex-shrink-0 h-10 w-10 rounded-full bg-brand-100 text-brand-600 flex items-center justify-center font-bold">
                {i + 1}
              </div>
              <div>
                <h3 className="font-semibold">{step.title}</h3>
                <p className="text-sm text-muted-foreground mt-1">{step.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* For Matchmakers */}
      <section className="bg-muted/40 rounded-xl p-8">
        <h2 className="text-2xl font-bold mb-8 text-center">For Professional Matchmakers</h2>
        <div className="grid gap-6 md:grid-cols-2">
          {STEPS_MATCHMAKER.map((step, i) => (
            <div key={step.title} className="flex gap-4">
              <div className="flex-shrink-0 h-10 w-10 rounded-full bg-brand-100 text-brand-600 flex items-center justify-center font-bold">
                {i + 1}
              </div>
              <div>
                <h3 className="font-semibold">{step.title}</h3>
                <p className="text-sm text-muted-foreground mt-1">{step.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Privacy section */}
      <section className="text-center">
        <h2 className="text-2xl font-bold mb-4">Privacy is not an afterthought</h2>
        <div className="grid gap-4 md:grid-cols-3 max-w-3xl mx-auto text-sm">
          {[
            { title: "Consent required", desc: "Your profile only goes live when YOU say so. Not before." },
            { title: "Contact protected", desc: "Phone and email are hidden until an introduction is accepted by both parties." },
            { title: "Revoke anytime", desc: "Remove your profile, revoke matchmaker access, or block users — instantly." },
          ].map((v) => (
            <div key={v.title} className="p-4 rounded-lg border">
              <h3 className="font-semibold mb-1">{v.title}</h3>
              <p className="text-muted-foreground">{v.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="text-center">
        <Button variant="brand" size="lg" asChild>
          <Link href="/register">Get Started</Link>
        </Button>
      </div>
    </div>
  );
}
