import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Heart, Shield, Users, Globe } from "lucide-react";
import { db } from "@/lib/db";

export async function generateMetadata() {
  const page = await db.siteContent.findUnique({ where: { slug: "about", isPublished: true } });
  return {
    title: (page?.metaTitle ?? page?.title ?? "About Us") + " — Rishta",
    description: page?.metaDesc ?? undefined,
  };
}

export default async function AboutPage() {
  const page = await db.siteContent.findUnique({ where: { slug: "about", isPublished: true } });

  if (page) {
    return (
      <div className="container-narrow py-16">
        <h1 className="text-4xl font-bold mb-6">{page.title}</h1>
        <div
          className="prose prose-sm max-w-none"
          dangerouslySetInnerHTML={{ __html: page.body }}
        />
      </div>
    );
  }

  // Fallback: hardcoded default content
  return (
    <div className="container-narrow py-16 space-y-16">
      <div className="text-center">
        <h1 className="text-4xl font-bold">About Rishta</h1>
        <p className="text-muted-foreground mt-4 max-w-2xl mx-auto text-lg">
          A matrimonial platform built with deep respect for community values, individual privacy,
          and the meaningful work of matchmakers.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-8 items-center">
        <div>
          <h2 className="text-2xl font-bold mb-4">Our Mission</h2>
          <p className="text-muted-foreground">
            Rishta was built to bridge the gap between modern privacy expectations and the deep community
            tradition of matchmaking in Indian communities. We believe that technology should serve people,
            not replace the nuanced human judgment that makes matchmaking meaningful.
          </p>
          <p className="text-muted-foreground mt-4">
            We started with Himachali communities because we understand them — the gotra traditions,
            the district-based networks, the role of experienced matchmakers who know families across
            generations. But the platform is designed from the ground up to serve any community.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-4">
          {[
            { icon: <Heart className="h-6 w-6 text-brand-500" />, title: "Consent First", desc: "Profiles are never published without the individual's explicit consent." },
            { icon: <Shield className="h-6 w-6 text-brand-500" />, title: "Privacy by Design", desc: "Contact details are protected and shared only when both parties agree." },
            { icon: <Users className="h-6 w-6 text-brand-500" />, title: "Matchmaker Respect", desc: "Matchmakers collaborate, not compete. Notes are private." },
            { icon: <Globe className="h-6 w-6 text-brand-500" />, title: "Community First", desc: "Platform configured around communities, not imposed on them." },
          ].map((v) => (
            <div key={v.title} className="p-4 rounded-lg border">
              <div className="mb-2">{v.icon}</div>
              <h3 className="font-semibold text-sm">{v.title}</h3>
              <p className="text-xs text-muted-foreground mt-1">{v.desc}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-muted/50 rounded-lg p-6 text-sm text-muted-foreground">
        <h3 className="font-semibold text-foreground mb-2">Legal &amp; Compliance Notice</h3>
        <p>
          Rishta is built with awareness of India's Digital Personal Data Protection (DPDP) Act 2023.
          Formal legal review under DPDP and other applicable laws is required before a public launch.
          This platform is currently in beta.
        </p>
      </div>

      <div className="text-center">
        <Button variant="brand" asChild>
          <Link href="/register">Join the Beta</Link>
        </Button>
      </div>
    </div>
  );
}
