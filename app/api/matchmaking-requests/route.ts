import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { z } from "zod";

const createSchema = z.object({
  matchmakerId: z.string().cuid(),
  serviceId: z.string().cuid().optional(),
  message: z.string().max(2000).optional(),
});

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const role = searchParams.get("role") ?? "customer"; // "customer" | "matchmaker"
  const page = Math.max(1, parseInt(searchParams.get("page") ?? "1", 10));
  const take = 20;

  let where: Record<string, unknown>;

  if (role === "matchmaker") {
    const profile = await db.matchmakerProfile.findUnique({ where: { userId: session.user.id } });
    if (!profile) return NextResponse.json({ error: "No matchmaker profile" }, { status: 403 });
    where = { matchmakerId: profile.id };
  } else {
    where = { customerId: session.user.id };
  }

  const requests = await db.matchmakingRequest.findMany({
    where,
    orderBy: { createdAt: "desc" },
    skip: (page - 1) * take,
    take: take + 1,
    include: {
      service: { select: { title: true, priceInr: true } },
      matchmaker: { select: { displayName: true, businessName: true, photoUrl: true, isVerified: true } },
      customer: { select: { name: true, image: true } },
    },
  });

  const hasMore = requests.length > take;
  return NextResponse.json({ requests: hasMore ? requests.slice(0, take) : requests, hasMore });
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

  const body = await req.json();
  const data = createSchema.parse(body);

  const matchmaker = await db.matchmakerProfile.findUnique({
    where: { id: data.matchmakerId, status: "ACTIVE" },
  });
  if (!matchmaker) return NextResponse.json({ error: "Matchmaker not found or not accepting requests." }, { status: 404 });

  // Don't allow duplicate open requests
  const existing = await db.matchmakingRequest.findFirst({
    where: {
      customerId: session.user.id,
      matchmakerId: data.matchmakerId,
      status: { in: ["PENDING", "ACCEPTED", "PAYMENT_PENDING", "IN_PROGRESS"] },
    },
  });
  if (existing) {
    return NextResponse.json({ error: "You already have an active request with this matchmaker." }, { status: 422 });
  }

  let priceInr: number | undefined;
  if (data.serviceId) {
    const service = await db.matchmakerService.findUnique({ where: { id: data.serviceId, matchmakerId: data.matchmakerId, isActive: true } });
    if (!service) return NextResponse.json({ error: "Selected service not found." }, { status: 404 });
    priceInr = service.priceInr;
  }

  const request = await db.matchmakingRequest.create({
    data: {
      customerId: session.user.id,
      matchmakerId: data.matchmakerId,
      serviceId: data.serviceId,
      message: data.message,
      priceInr,
    },
    include: {
      matchmaker: { select: { displayName: true } },
      service: { select: { title: true, priceInr: true } },
    },
  });

  return NextResponse.json({ request }, { status: 201 });
}
