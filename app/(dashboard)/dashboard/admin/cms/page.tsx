import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ChevronLeft, FileText, Plus, Pencil } from "lucide-react";
import { formatDate } from "@/lib/utils";

export const metadata = { title: "CMS Pages — Admin" };

const DEFAULT_SLUGS = [
  { slug: "about", title: "About Us" },
  { slug: "privacy", title: "Privacy Policy" },
  { slug: "terms", title: "Terms & Conditions" },
  { slug: "faq", title: "FAQ" },
  { slug: "contact", title: "Contact Us" },
  { slug: "safety", title: "Safety Guidelines" },
];

export default async function AdminCmsPage() {
  const session = await auth();
  if (!session) redirect("/login");

  const isAdmin = await db.userRole.findFirst({
    where: { userId: session.user.id, role: "PLATFORM_ADMIN", isActive: true },
  });
  if (!isAdmin) redirect("/dashboard");

  const pages = await db.siteContent.findMany({ orderBy: { slug: "asc" } });
  const pageMap = new Map(pages.map((p) => [p.slug, p]));

  return (
    <div className="max-w-3xl space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" asChild>
            <Link href="/dashboard/admin"><ChevronLeft className="h-4 w-4 mr-1" />Admin</Link>
          </Button>
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <FileText className="h-6 w-6 text-brand-500" /> CMS Pages
            </h1>
            <p className="text-muted-foreground text-sm">
              Manage public-facing static page content.
            </p>
          </div>
        </div>
        <Button variant="brand" size="sm" asChild>
          <Link href="/dashboard/admin/cms/new"><Plus className="h-4 w-4 mr-1" />New Page</Link>
        </Button>
      </div>

      {/* Default pages — always show these with edit or create action */}
      <div className="space-y-2">
        <p className="text-sm font-medium text-muted-foreground">Standard Pages</p>
        {DEFAULT_SLUGS.map(({ slug, title }) => {
          const page = pageMap.get(slug);
          return (
            <Card key={slug}>
              <CardContent className="p-4 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-medium">{page?.title ?? title}</span>
                    <code className="text-xs text-muted-foreground bg-muted px-1 py-0.5 rounded">/{slug}</code>
                    {page ? (
                      <Badge variant={page.isPublished ? "success" : "warning"} className="text-xs">
                        {page.isPublished ? "Published" : "Draft"}
                      </Badge>
                    ) : (
                      <Badge variant="default" className="text-xs">Not created</Badge>
                    )}
                  </div>
                  {page && (
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Updated {formatDate(page.updatedAt)}
                    </p>
                  )}
                </div>
                <Button variant="outline" size="sm" asChild className="shrink-0">
                  <Link href={`/dashboard/admin/cms/${slug}`}>
                    <Pencil className="h-3.5 w-3.5 mr-1" />
                    {page ? "Edit" : "Create"}
                  </Link>
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Custom pages not in the standard list */}
      {pages.filter((p) => !DEFAULT_SLUGS.some((d) => d.slug === p.slug)).length > 0 && (
        <div className="space-y-2">
          <p className="text-sm font-medium text-muted-foreground">Custom Pages</p>
          {pages
            .filter((p) => !DEFAULT_SLUGS.some((d) => d.slug === p.slug))
            .map((page) => (
              <Card key={page.id}>
                <CardContent className="p-4 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-medium">{page.title}</span>
                      <code className="text-xs text-muted-foreground bg-muted px-1 py-0.5 rounded">/{page.slug}</code>
                      <Badge variant={page.isPublished ? "success" : "warning"} className="text-xs">
                        {page.isPublished ? "Published" : "Draft"}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Updated {formatDate(page.updatedAt)}
                    </p>
                  </div>
                  <Button variant="outline" size="sm" asChild className="shrink-0">
                    <Link href={`/dashboard/admin/cms/${page.slug}`}>
                      <Pencil className="h-3.5 w-3.5 mr-1" />Edit
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            ))}
        </div>
      )}
    </div>
  );
}
