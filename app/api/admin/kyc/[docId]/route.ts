import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { z } from "zod";
import { createAuditLog } from "@/lib/permissions";

type Params = { params: Promise<{ docId: string }> };

const reviewSchema = z.object({
  action: z.enum(["APPROVE", "REJECT"]),
  note: z.string().max(1000).optional(),
});

export async function PATCH(req: NextRequest, { params }: Params) {
  const session = await auth();
  if (!session?.user.roles.includes("PLATFORM_ADMIN")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { docId } = await params;
  const body = await req.json();
  const { action, note } = reviewSchema.parse(body);

  const doc = await db.matchmakerKYCDocument.findUnique({ where: { id: docId } });
  if (!doc) return NextResponse.json({ error: "Document not found" }, { status: 404 });

  const newStatus = action === "APPROVE" ? "APPROVED" : "REJECTED";

  const updated = await db.matchmakerKYCDocument.update({
    where: { id: docId },
    data: {
      status: newStatus,
      reviewedAt: new Date(),
      reviewedBy: session.user.id,
      note,
    },
  });

  // If approved, check if matchmaker should be marked as verified
  if (action === "APPROVE") {
    const approvedCount = await db.matchmakerKYCDocument.count({
      where: { matchmakerId: doc.matchmakerId, status: "APPROVED" },
    });
    if (approvedCount >= 1) {
      await db.matchmakerProfile.update({
        where: { id: doc.matchmakerId },
        data: { isVerified: true, verifiedAt: new Date(), verifiedBy: session.user.id },
      });
    }
  }

  await createAuditLog({
    userId: session.user.id,
    action: `KYC_${action}`,
    entityType: "MatchmakerKYCDocument",
    entityId: docId,
    newValues: { status: newStatus, note },
  });

  return NextResponse.json({ document: updated });
}
