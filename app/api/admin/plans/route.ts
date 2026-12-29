import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { z } from "zod";

const PLAN_TYPES = [
  "FREE", "INDIVIDUAL_BASIC", "INDIVIDUAL_PREMIUM",
  "MATCHMAKER_BASIC", "MATCHMAKER_PRO", "COMMUNITY_BASIC", "COMMUNITY_PRO",
] as const;

const createSchema = z.object({
  name: z.string().min(1).max(100),
  type: z.enum(PLAN_TYPES),
  priceInr: z.number().int().min(0),
  durationDays: z.number().int().min(1).max(3650),
  maxProfiles: z.number().int().min(1).optional().nullable(),
  maxIntroductions: z.number().int().min(0).optional().nullable(),
  features: z.string().min(1),
  isActive: z.boolean().optional(),
});

async function requireAdmin(req: NextRequest) {
  const session = await auth();
  if (!session) return null;
  const role = await db.userRole.findFirst({
    where: { userId: session.user.id, role: "PLATFORM_ADMIN", isActive: true },
  });
  return role ? session : null;
}

export async function GET(req: NextRequest) {
  const session = await requireAdmin(req);
  if (!session) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const plans = await db.plan.findMany({ orderBy: [{ isActive: "desc" }, { priceInr: "asc" }] });
  return NextResponse.json({ plans });
}

export async function POST(req: NextRequest) {
  const session = await requireAdmin(req);
  if (!session) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json();
  const data = createSchema.parse(body);

  const plan = await db.plan.create({ data });

  await db.auditLog.create({
    data: {
      userId: session.user.id,
      action: "PLAN_CREATED",
      entityType: "Plan",
      entityId: plan.id,
      newValues: JSON.stringify({ name: plan.name, type: plan.type, priceInr: plan.priceInr }),
      ipAddress: req.headers.get("x-forwarded-for") ?? undefined,
    },
  });

  return NextResponse.json({ plan }, { status: 201 });
}
