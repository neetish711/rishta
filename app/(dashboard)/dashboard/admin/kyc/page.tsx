import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { KYCReviewPanel } from "@/components/admin/kyc-review-panel";

export const metadata = { title: "KYC Review — Admin" };

export default async function AdminKYCPage() {
  const session = await auth();
  if (!session?.user.roles.includes("PLATFORM_ADMIN")) redirect("/dashboard");

  const pending = await db.matchmakerKYCDocument.findMany({
    where: { status: { in: ["PENDING", "UNDER_REVIEW"] } },
    orderBy: { submittedAt: "asc" },
    include: {
      matchmaker: { select: { displayName: true, businessName: true } },
    },
  });

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">KYC Document Review</h1>
          <p className="text-muted-foreground text-sm">Approve or reject matchmaker identity documents.</p>
        </div>
        <Badge variant="secondary">{pending.length} pending</Badge>
      </div>

      {pending.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center text-muted-foreground">
            <p>No documents awaiting review.</p>
          </CardContent>
        </Card>
      ) : (
        <KYCReviewPanel documents={pending as never} reviewerId={session.user.id} />
      )}
    </div>
  );
}
