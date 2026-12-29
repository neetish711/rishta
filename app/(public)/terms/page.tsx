import { db } from "@/lib/db";

export async function generateMetadata() {
  const page = await db.siteContent.findUnique({ where: { slug: "terms", isPublished: true } });
  return {
    title: (page?.metaTitle ?? page?.title ?? "Terms of Service") + " — Rishta",
    description: page?.metaDesc ?? undefined,
  };
}

export default async function TermsPage() {
  const page = await db.siteContent.findUnique({ where: { slug: "terms", isPublished: true } });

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
    <div className="container-narrow py-16 prose prose-sm max-w-none">
      <h1>Terms of Service</h1>
      <p className="text-muted-foreground text-sm">Last updated: December 2024 — Beta version.</p>

      <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-8 not-prose">
        <p className="text-sm text-amber-800">
          <strong>Beta Notice:</strong> These terms cover the beta version of the platform.
          They will be revised and legally reviewed before public launch.
        </p>
      </div>

      <h2>Acceptance</h2>
      <p>By using Rishta, you agree to these terms. If you do not agree, do not use the platform.</p>

      <h2>Eligibility</h2>
      <ul>
        <li>You must be at least 18 years old</li>
        <li>You must provide accurate information</li>
        <li>You must be legally eligible to marry under applicable law</li>
        <li>You may not create accounts on behalf of others without their consent</li>
      </ul>

      <h2>Prohibited conduct</h2>
      <ul>
        <li>Providing false or misleading information</li>
        <li>Harassment, abuse, or threatening other users</li>
        <li>Using the platform for commercial solicitation unrelated to matchmaking</li>
        <li>Scraping, copying, or misusing platform data</li>
        <li>Creating accounts to circumvent suspensions</li>
        <li>Sharing another user's contact information without consent</li>
      </ul>

      <h2>Matchmaker responsibilities</h2>
      <p>Matchmakers who manage profiles on behalf of others must:</p>
      <ul>
        <li>Have explicit, documented consent from the profile owner</li>
        <li>Act in the best interest of the people they represent</li>
        <li>Not disclose contact details or sensitive information without consent</li>
        <li>Disclose their professional relationship when introducing profiles</li>
      </ul>

      <h2>No guarantees</h2>
      <p>Rishta does not guarantee matches, relationships, or marriages. We do not verify all information
      provided by users. We are a technology platform, not a marriage bureau or relationship counselling service.</p>

      <h2>Suspension and termination</h2>
      <p>We may suspend or terminate accounts that violate these terms, at our discretion. We will endeavour
      to notify you of the reason unless doing so would compromise an ongoing investigation.</p>

      <h2>Limitation of liability</h2>
      <p>Rishta is provided as-is during the beta period. We are not liable for decisions made based on
      information on the platform, nor for the actions of other users.</p>

      <h2>Contact</h2>
      <p>For questions about these terms: legal@rishta.dev</p>
    </div>
  );
}
