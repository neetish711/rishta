import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { z } from "zod";

const updateSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  priceInr: z.number().int().min(0).optional(),
  durationDays: z.number().int().min(1).max(3650).optional(),
  maxProfiles: z.number().int().min(1).optional().nullable(),
  maxIntroductions: z.number().int().min(0).optional().nullable(),
  features: z.string().min(1).optional(),
  isActive: z.boolean().optional(),
});

type Params = { params: Promise<{ planId: string }> };

async function requireAdmin(req: NextRequest) {
  const session = await auth();
  if (!session) return null;
  const role = await db.userRole.findFirst({
    where: { userId: session.user.id, role: "PLATFORM_ADMIN", isActive: true },
  });
  return role ? session : null;
}

export async function PATCH(req: NextRequest, { params }: Params) {
  const session = await requireAdmin(req);
  if (!session) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { planId } = await params;
  const existing = await db.plan.findUnique({ where: { id: planId } });
  if (!existing) return NextResponse.json({ error: "Plan not found" }, { status: 404 });

  const body = await req.json();
  const data = updateSchema.parse(body);

  const plan = await db.plan.update({ where: { id: planId }, data });

  await db.auditLog.create({
    data: {
      userId: session.user.id,
      action: "PLAN_UPDATED",
      entityType: "Plan",
      entityId: planId,
      oldValues: JSON.stringify({ name: existing.name, priceInr: existing.priceInr, isActive: existing.isActive }),
      newValues: JSON.stringify(data),
      ipAddress: req.headers.get("x-forwarded-for") ?? undefined,
    },
  });

  return NextResponse.json({ plan });
}

export async function DELETE(req: NextRequest, { params }: Params) {
  const session = await requireAdmin(req);
  if (!session) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { planId } = await params;
  const plan = await db.plan.findUnique({
    where: { id: planId },
    include: { _count: { select: { subscriptions: true } } },
  });
  if (!plan) return NextResponse.json({ error: "Plan not found" }, { status: 404 });

  if (plan._count.subscriptions > 0) {
    return NextResponse.json(
      { error: `Cannot delete: ${plan._count.subscriptions} subscriptions reference this plan. Deactivate it instead.` },
      { status: 409 }
    );
  }

  await db.plan.delete({ where: { id: planId } });

  await db.auditLog.create({
    data: {
      userId: session.user.id,
      action: "PLAN_DELETED",
      entityType: "Plan",
      entityId: planId,
      oldValues: JSON.stringify({ name: plan.name, type: plan.type }),
      ipAddress: req.headers.get("x-forwarded-for") ?? undefined,
    },
  });

  return NextResponse.json({ deleted: true });
}
