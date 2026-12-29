import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ChevronLeft, FileText } from "lucide-react";
import { CmsEditor } from "@/components/admin/cms-editor";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return { title: `${slug === "new" ? "New Page" : `Edit: ${slug}`} — CMS Admin` };
}

type PageProps = { params: Promise<{ slug: string }> };

const DEFAULT_TITLES: Record<string, string> = {
  about: "About Us",
  privacy: "Privacy Policy",
  terms: "Terms & Conditions",
  faq: "FAQ",
  contact: "Contact Us",
  safety: "Safety Guidelines",
};

export default async function CmsEditorPage({ params }: PageProps) {
  const session = await auth();
  if (!session) redirect("/login");

  const isAdmin = await db.userRole.findFirst({
    where: { userId: session.user.id, role: "PLATFORM_ADMIN", isActive: true },
  });
  if (!isAdmin) redirect("/dashboard");

  const { slug } = await params;
  const isNew = slug === "new";

  let page = null;
  if (!isNew) {
    page = await db.siteContent.findUnique({ where: { slug } });
  }

  const pageTitle = isNew ? "New Page" : (page?.title ?? DEFAULT_TITLES[slug] ?? slug);

  return (
    <div className="max-w-4xl space-y-5">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/dashboard/admin/cms"><ChevronLeft className="h-4 w-4 mr-1" />CMS Pages</Link>
        </Button>
        <div>
          <h1 className="text-xl font-bold flex items-center gap-2">
            <FileText className="h-5 w-5 text-brand-500" />
            {isNew ? "New Page" : `Edit: ${pageTitle}`}
          </h1>
          {!isNew && (
            <p className="text-xs text-muted-foreground">
              Slug: <code className="bg-muted px-1 rounded">/{slug}</code>
              {" · "}
              <a href={`/${slug}`} target="_blank" rel="noopener noreferrer" className="underline">
                View public page
              </a>
            </p>
          )}
        </div>
      </div>

      <Card>
        <CardContent className="p-5">
          <CmsEditor
            mode={isNew ? "create" : "edit"}
            initial={
              page
                ? {
                    slug: page.slug,
                    title: page.title,
                    body: page.body,
                    metaTitle: page.metaTitle ?? "",
                    metaDesc: page.metaDesc ?? "",
                    isPublished: page.isPublished,
                  }
                : { slug: isNew ? "" : slug, title: DEFAULT_TITLES[slug] ?? "" }
            }
          />
        </CardContent>
      </Card>
    </div>
  );
}
