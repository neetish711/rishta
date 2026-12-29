import { db } from "@/lib/db";

export async function generateMetadata() {
  const page = await db.siteContent.findUnique({ where: { slug: "privacy", isPublished: true } });
  return {
    title: (page?.metaTitle ?? page?.title ?? "Privacy Policy") + " — Rishta",
    description: page?.metaDesc ?? undefined,
  };
}

export default async function PrivacyPage() {
  const page = await db.siteContent.findUnique({ where: { slug: "privacy", isPublished: true } });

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
      <h1>Privacy Policy</h1>
      <p className="text-muted-foreground text-sm">Last updated: December 2024 — Beta version. Subject to revision before public launch.</p>

      <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-8 not-prose">
        <p className="text-sm text-amber-800">
          <strong>Beta Notice:</strong> This platform is in beta. The privacy policy below describes
          our intended data practices. Formal legal review under India's DPDP Act 2023 and other applicable
          laws is required before public launch. If you have questions, contact us at privacy@rishta.dev.
        </p>
      </div>

      <h2>What data we collect</h2>
      <ul>
        <li><strong>Account data:</strong> Name, email address, phone number, password (hashed)</li>
        <li><strong>Profile data:</strong> Personal, educational, and family information you choose to provide</li>
        <li><strong>Interaction data:</strong> Introductions, shortlists, messages, notifications</li>
        <li><strong>Consent records:</strong> When and how you consented to publishing your profile</li>
        <li><strong>Audit logs:</strong> Actions taken on your account for security and dispute resolution</li>
      </ul>

      <h2>How we use your data</h2>
      <ul>
        <li>To provide matching and introduction services</li>
        <li>To allow matchmakers you authorise to manage your profile</li>
        <li>To send notifications about introductions and account activity</li>
        <li>To investigate reports and resolve disputes</li>
        <li>To comply with applicable legal obligations</li>
      </ul>

      <h2>Your consent and control</h2>
      <p>Your matrimonial profile is never shown to other users until you explicitly consent to publishing it.
      You can withdraw consent at any time, which immediately marks your profile as inactive and removes it
      from search results. You can also revoke access from matchmakers managing your profile at any time.</p>

      <h2>Sensitive information</h2>
      <p>Contact details (phone, email) are never shown in search results or profile views unless you have
      accepted an introduction from the person viewing your profile. Matchmaker notes about your profile
      are private to the matchmaker and are never shared with you or other users.</p>

      <h2>Data sharing</h2>
      <p>We do not sell your data. We share it only with:</p>
      <ul>
        <li>Matchmakers you explicitly authorise</li>
        <li>Service providers necessary to operate the platform (hosting, email)</li>
        <li>Law enforcement when legally required</li>
      </ul>

      <h2>Data retention and deletion</h2>
      <p>You may request deletion of your account and all associated data at any time. We will process
      deletion requests within 30 days. Some data (audit logs, payment records) may be retained longer
      as required by law.</p>

      <h2>Contact</h2>
      <p>For privacy inquiries: privacy@rishta.dev</p>
    </div>
  );
}
