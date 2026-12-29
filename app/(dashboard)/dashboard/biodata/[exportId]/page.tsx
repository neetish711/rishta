import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { ChevronLeft, Share2, Copy, FileText } from "lucide-react";
import { CopyLinkButton } from "@/components/biodata/copy-link-button";

type Props = { params: Promise<{ exportId: string }> };

export default async function BiodataExportPage({ params }: Props) {
  const session = await auth();
  if (!session) redirect("/login");

  const { exportId } = await params;

  const exported = await db.biodataExport.findUnique({
    where: { id: exportId },
    include: {
      template: true,
      profile: {
        include: {
          owner: { select: { name: true } },
          fieldVisibilities: true,
        },
      },
    },
  });

  if (!exported || exported.profile.ownerId !== session.user.id) notFound();

  const includedFields: string[] = JSON.parse(exported.includedFields);
  const isExpired = exported.shareExpiry && exported.shareExpiry < new Date();
  const shareUrl = exported.shareToken
    ? `${process.env.NEXTAUTH_URL ?? ""}/biodata/${exported.shareToken}`
    : null;

  return (
    <div className="max-w-xl space-y-6">
      <div>
        <Button variant="ghost" size="sm" asChild>
          <Link href="/dashboard/biodata"><ChevronLeft className="h-4 w-4 mr-1" />Biodata</Link>
        </Button>
      </div>

      <div className="flex items-center justify-between gap-2">
        <div>
          <h1 className="text-xl font-bold">{exported.template.name} Biodata</h1>
          <p className="text-muted-foreground text-sm">{exported.profile.owner?.name}</p>
        </div>
        <FileText className="h-8 w-8 text-muted-foreground/40" />
      </div>

      {shareUrl && (
        <Card className={isExpired ? "border-destructive/40 bg-destructive/5" : "border-primary/40 bg-primary/5"}>
          <CardContent className="p-4 space-y-2">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">Shareable Link</p>
                {isExpired ? (
                  <Badge variant="destructive" className="text-xs mt-1">Expired</Badge>
                ) : exported.shareExpiry ? (
                  <p className="text-xs text-muted-foreground">Expires {new Date(exported.shareExpiry).toLocaleDateString()}</p>
                ) : null}
              </div>
              {!isExpired && <Share2 className="h-4 w-4 text-primary" />}
            </div>
            {!isExpired && (
              <div className="flex items-center gap-2">
                <code className="text-xs bg-background px-2 py-1 rounded flex-1 truncate">{shareUrl}</code>
                <CopyLinkButton url={shareUrl} />
              </div>
            )}
          </CardContent>
        </Card>
      )}

      <Card>
        <CardContent className="p-4">
          <p className="text-xs text-muted-foreground mb-3 uppercase tracking-wide font-semibold">{includedFields.length} Fields Included</p>
          <div className="flex flex-wrap gap-1.5">
            {includedFields.map((f) => (
              <Badge key={f} variant="outline" className="text-xs">{f}</Badge>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
