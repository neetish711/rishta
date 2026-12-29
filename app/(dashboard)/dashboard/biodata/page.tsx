import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plus, FileText, Share2, Download } from "lucide-react";
import { BiodataBuilder } from "@/components/biodata/biodata-builder";

export const metadata = { title: "Biodata — Rishta" };

export default async function BiodataPage() {
  const session = await auth();
  if (!session) redirect("/login");

  const [myProfiles, templates, myExports] = await Promise.all([
    db.matrimonialProfile.findMany({
      where: { ownerId: session.user.id },
      select: { id: true, displayName: true },
    }),
    db.biodataTemplate.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
    }),
    db.biodataExport.findMany({
      where: { profile: { ownerId: session.user.id } },
      orderBy: { createdAt: "desc" },
      take: 10,
      include: { template: { select: { name: true } } },
    }),
  ]);

  if (myProfiles.length === 0) {
    return (
      <div className="max-w-xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Biodata Builder</h1>
          <p className="text-muted-foreground text-sm mt-1">Create a beautiful printable biodata.</p>
        </div>
        <Card>
          <CardContent className="p-8 text-center">
            <FileText className="h-12 w-12 mx-auto mb-3 opacity-30" />
            <p className="font-medium">No profile found</p>
            <p className="text-sm text-muted-foreground mb-4">You need a matrimonial profile before creating a biodata.</p>
            <Button variant="brand" asChild>
              <Link href="/dashboard/profiles/create">Create Profile</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Biodata Builder</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Choose a template, select fields to include, and generate a shareable biodata.
        </p>
      </div>

      <BiodataBuilder profiles={myProfiles} templates={templates} />

      {myExports.length > 0 && (
        <div>
          <h2 className="text-base font-semibold mb-3">Recent Exports</h2>
          <div className="space-y-2">
            {myExports.map((e) => (
              <Card key={e.id}>
                <CardContent className="p-3 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <FileText className="h-4 w-4 text-muted-foreground shrink-0" />
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate">{e.template.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(e.createdAt).toLocaleDateString()}
                        {e.shareToken && " · Shareable"}
                        {e.shareExpiry && new Date(e.shareExpiry) < new Date() && (
                          <Badge variant="destructive" className="ml-1 text-xs">Expired</Badge>
                        )}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-1 shrink-0">
                    {e.shareToken && new Date(e.shareExpiry ?? 0) > new Date() && (
                      <Button variant="ghost" size="icon" className="h-7 w-7" asChild>
                        <Link href={`/biodata/${e.shareToken}`} target="_blank">
                          <Share2 className="h-3.5 w-3.5" />
                        </Link>
                      </Button>
                    )}
                    <Button variant="ghost" size="sm" className="h-7 text-xs" asChild>
                      <Link href={`/dashboard/biodata/${e.id}`}>View</Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
