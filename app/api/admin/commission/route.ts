import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { z } from "zod";
import { createAuditLog } from "@/lib/permissions";

const schema = z.object({
  rate: z.number().min(0).max(0.5),
  minAmountInr: z.number().int().min(0),
  note: z.string().max(500).optional(),
});

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user.roles.includes("PLATFORM_ADMIN")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const data = schema.parse(body);

  // Deactivate all existing configs
  await db.platformCommissionConfig.updateMany({ where: { isActive: true }, data: { isActive: false } });

  const config = await db.platformCommissionConfig.create({
    data: {
      rate: data.rate,
      minAmountInr: data.minAmountInr,
      isActive: true,
      effectiveFrom: new Date(),
      createdBy: session.user.id,
      note: data.note,
    },
  });

  await createAuditLog({
    userId: session.user.id,
    action: "COMMISSION_RATE_UPDATED",
    entityType: "PlatformCommissionConfig",
    entityId: config.id,
    newValues: { rate: data.rate, minAmountInr: data.minAmountInr, note: data.note },
  });

  return NextResponse.json({ config }, { status: 201 });
}
