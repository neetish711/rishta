import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { z } from "zod";

type Params = { params: Promise<{ serviceId: string }> };

const updateSchema = z.object({
  title: z.string().min(3).max(100).optional(),
  description: z.string().max(1000).optional(),
  priceInr: z.number().int().min(500).optional(),
  durationDays: z.number().int().min(1).max(365).optional().nullable(),
  isActive: z.boolean().optional(),
});

async function getOwnedService(serviceId: string, userId: string) {
  const profile = await db.matchmakerProfile.findUnique({ where: { userId } });
  if (!profile) return null;
  return db.matchmakerService.findUnique({ where: { id: serviceId, matchmakerId: profile.id } });
}

export async function PATCH(req: NextRequest, { params }: Params) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

  const { serviceId } = await params;
  const service = await getOwnedService(serviceId, session.user.id);
  if (!service) return NextResponse.json({ error: "Service not found" }, { status: 404 });

  const body = await req.json();
  const data = updateSchema.parse(body);

  const updated = await db.matchmakerService.update({ where: { id: serviceId }, data });
  return NextResponse.json({ service: updated });
}

export async function DELETE(req: NextRequest, { params }: Params) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

  const { serviceId } = await params;
  const service = await getOwnedService(serviceId, session.user.id);
  if (!service) return NextResponse.json({ error: "Service not found" }, { status: 404 });

  // Check no active requests
  const active = await db.matchmakingRequest.count({
    where: { serviceId, status: { in: ["PENDING", "ACCEPTED", "PAYMENT_PENDING", "IN_PROGRESS"] } },
  });
  if (active > 0) {
    return NextResponse.json({ error: "Cannot delete a service with active requests." }, { status: 422 });
  }

  await db.matchmakerService.update({ where: { id: serviceId }, data: { isActive: false } });
  return NextResponse.json({ success: true });
}
