import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { z } from "zod";

type Params = { params: Promise<{ requestId: string }> };

const reviewSchema = z.object({
  rating: z.number().int().min(1).max(5),
  review: z.string().max(2000).optional(),
});

export async function POST(req: NextRequest, { params }: Params) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

  const { requestId } = await params;

  const request = await db.matchmakingRequest.findUnique({
    where: { id: requestId },
    include: { matchmaker: { select: { id: true } } },
  });

  if (!request) return NextResponse.json({ error: "Request not found" }, { status: 404 });
  if (request.customerId !== session.user.id) return NextResponse.json({ error: "Only the customer can submit a review." }, { status: 403 });
  if (request.status !== "COMPLETED") return NextResponse.json({ error: "Reviews can only be submitted for completed requests." }, { status: 422 });

  const existing = await db.matchmakerReview.findUnique({ where: { requestId } });
  if (existing) return NextResponse.json({ error: "You have already submitted a review for this request." }, { status: 409 });

  const body = await req.json();
  const data = reviewSchema.parse(body);

  const review = await db.matchmakerReview.create({
    data: {
      requestId,
      matchmakerId: request.matchmaker.id,
      customerId: session.user.id,
      rating: data.rating,
      review: data.review,
      isVerified: true,
    },
  });

  // Update aggregated stats on matchmaker profile
  const stats = await db.matchmakerReview.aggregate({
    where: { matchmakerId: request.matchmaker.id, isHidden: false, isVerified: true },
    _avg: { rating: true },
    _count: { id: true },
  });

  await db.matchmakerProfile.update({
    where: { id: request.matchmaker.id },
    data: {
      averageRating: stats._avg.rating ?? undefined,
      totalReviews: stats._count.id,
    },
  });

  return NextResponse.json({ review }, { status: 201 });
}
