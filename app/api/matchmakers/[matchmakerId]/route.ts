import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

type Params = { params: Promise<{ matchmakerId: string }> };

export async function GET(req: NextRequest, { params }: Params) {
  const { matchmakerId } = await params;

  const matchmaker = await db.matchmakerProfile.findUnique({
    where: { id: matchmakerId },
    include: {
      user: { select: { name: true, image: true, createdAt: true } },
      serviceAreasList: { select: { state: true, district: true, city: true, country: true } },
      services: { where: { isActive: true }, orderBy: { priceInr: "asc" } },
      reviews: {
        where: { isHidden: false, isVerified: true },
        orderBy: { createdAt: "desc" },
        take: 10,
        include: { customer: { select: { name: true, image: true } } },
      },
      kycDocuments: { where: { status: "APPROVED" }, select: { type: true, reviewedAt: true } },
    },
  });

  if (!matchmaker || matchmaker.status !== "ACTIVE") {
    return NextResponse.json({ error: "Matchmaker not found" }, { status: 404 });
  }

  // Hide contact info unless the user is a verified member who has an active request
  const session = await auth();
  let showContact = false;
  if (session) {
    const activeRequest = await db.matchmakingRequest.findFirst({
      where: { customerId: session.user.id, matchmakerId, status: { in: ["ACCEPTED", "PAYMENT_PENDING", "IN_PROGRESS"] } },
    });
    showContact = !!activeRequest;
  }

  return NextResponse.json({
    matchmaker: {
      ...matchmaker,
      phone: showContact ? matchmaker.phone : undefined,
    },
    showContact,
  });
}
