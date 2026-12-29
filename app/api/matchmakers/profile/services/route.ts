import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { z } from "zod";

const createSchema = z.object({
  title: z.string().min(3).max(100),
  description: z.string().max(1000).optional(),
  priceInr: z.number().int().min(500, "Minimum price is ₹500"),
  durationDays: z.number().int().min(1).max(365).optional(),
});

const updateSchema = createSchema.partial().extend({ isActive: z.boolean().optional() });

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

  const profile = await db.matchmakerProfile.findUnique({ where: { userId: session.user.id } });
  if (!profile) return NextResponse.json({ error: "No matchmaker profile found" }, { status: 404 });

  const services = await db.matchmakerService.findMany({
    where: { matchmakerId: profile.id },
    orderBy: { createdAt: "asc" },
  });

  return NextResponse.json({ services });
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

  const profile = await db.matchmakerProfile.findUnique({ where: { userId: session.user.id } });
  if (!profile) return NextResponse.json({ error: "No matchmaker profile found" }, { status: 404 });

  const body = await req.json();
  const data = createSchema.parse(body);

  // Cap at 10 services
  const count = await db.matchmakerService.count({ where: { matchmakerId: profile.id } });
  if (count >= 10) return NextResponse.json({ error: "Maximum 10 services allowed." }, { status: 422 });

  const service = await db.matchmakerService.create({
    data: { matchmakerId: profile.id, ...data },
  });

  return NextResponse.json({ service }, { status: 201 });
}
