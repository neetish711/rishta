import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { z } from "zod";
import { createAuditLog } from "@/lib/permissions";

type Params = { params: Promise<{ payoutId: string }> };

const schema = z.object({
  reference: z.string().max(200).optional(),
  note: z.string().max(500).optional(),
});

export async function PATCH(req: NextRequest, { params }: Params) {
  const session = await auth();
  if (!session?.user.roles.includes("PLATFORM_ADMIN")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { payoutId } = await params;
  const payout = await db.matchmakerPayout.findUnique({ where: { id: payoutId } });
  if (!payout) return NextResponse.json({ error: "Payout not found" }, { status: 404 });
  if (payout.status !== "PENDING") return NextResponse.json({ error: "Payout already processed." }, { status: 422 });

  const body = await req.json();
  const data = schema.parse(body);

  const updated = await db.matchmakerPayout.update({
    where: { id: payoutId },
    data: {
      status: "PROCESSED",
      reference: data.reference,
      note: data.note,
      processedAt: new Date(),
    },
  });

  await createAuditLog({
    userId: session.user.id,
    action: "PAYOUT_PROCESSED",
    entityType: "MatchmakerPayout",
    entityId: payoutId,
    newValues: { reference: data.reference, note: data.note },
  });

  return NextResponse.json({ payout: updated });
}
