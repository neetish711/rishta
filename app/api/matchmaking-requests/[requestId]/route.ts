import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { z } from "zod";
import { MatchmakingRequestStatus } from "@prisma/client";

type Params = { params: Promise<{ requestId: string }> };

const actionSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("accept"), responseNote: z.string().max(1000).optional(), priceInr: z.number().int().min(500).optional() }),
  z.object({ action: z.literal("reject"), responseNote: z.string().max(1000).optional() }),
  z.object({ action: z.literal("start") }),
  z.object({ action: z.literal("complete") }),
  z.object({ action: z.literal("cancel"), cancellationReason: z.string().max(500).optional() }),
  z.object({ action: z.literal("dispute"), disputeReason: z.string().min(10).max(2000) }),
]);

const MATCHMAKER_ACTIONS: Record<string, MatchmakingRequestStatus> = {
  accept: "ACCEPTED",
  reject: "REJECTED",
  start: "IN_PROGRESS",
  complete: "COMPLETED",
};

const CUSTOMER_ACTIONS: Record<string, MatchmakingRequestStatus> = {
  cancel: "CANCELLED",
  dispute: "DISPUTED",
};

// Allowed status transitions
const TRANSITIONS: Partial<Record<MatchmakingRequestStatus, string[]>> = {
  PENDING: ["accept", "reject", "cancel"],
  ACCEPTED: ["start", "cancel"],
  IN_PROGRESS: ["complete", "cancel", "dispute"],
};

export async function GET(req: NextRequest, { params }: Params) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

  const { requestId } = await params;

  const request = await db.matchmakingRequest.findUnique({
    where: { id: requestId },
    include: {
      service: true,
      matchmaker: { select: { displayName: true, businessName: true, photoUrl: true, isVerified: true, userId: true } },
      customer: { select: { id: true, name: true, image: true } },
      review: true,
      transaction: { select: { paymentStatus: true, grossAmountInr: true, commissionInr: true, netAmountInr: true } },
    },
  });

  if (!request) return NextResponse.json({ error: "Request not found" }, { status: 404 });

  const isCustomer = request.customerId === session.user.id;
  const isMatchmaker = request.matchmaker.userId === session.user.id;
  if (!isCustomer && !isMatchmaker) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  return NextResponse.json({ request, isCustomer, isMatchmaker });
}

export async function PATCH(req: NextRequest, { params }: Params) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

  const { requestId } = await params;

  const request = await db.matchmakingRequest.findUnique({
    where: { id: requestId },
    include: { matchmaker: { select: { userId: true } } },
  });
  if (!request) return NextResponse.json({ error: "Request not found" }, { status: 404 });

  const isCustomer = request.customerId === session.user.id;
  const isMatchmaker = request.matchmaker.userId === session.user.id;
  if (!isCustomer && !isMatchmaker) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json();
  const parsed = actionSchema.parse(body);
  const { action } = parsed;

  const allowedActions = TRANSITIONS[request.status] ?? [];
  if (!allowedActions.includes(action)) {
    return NextResponse.json({ error: `Action '${action}' is not allowed when status is '${request.status}'.` }, { status: 422 });
  }

  // Matchmaker-only actions
  if (action in MATCHMAKER_ACTIONS && !isMatchmaker) {
    return NextResponse.json({ error: "Only the matchmaker can perform this action." }, { status: 403 });
  }

  // Customer-only actions
  if (action in CUSTOMER_ACTIONS && !isCustomer) {
    return NextResponse.json({ error: "Only the customer can perform this action." }, { status: 403 });
  }

  const now = new Date();
  const updateData: Record<string, unknown> = {};

  if (action === "accept") {
    updateData.status = "ACCEPTED";
    updateData.acceptedAt = now;
    if ("responseNote" in parsed) updateData.responseNote = parsed.responseNote;
    if ("priceInr" in parsed && parsed.priceInr) updateData.priceInr = parsed.priceInr;
  } else if (action === "reject") {
    updateData.status = "REJECTED";
    updateData.rejectedAt = now;
    if ("responseNote" in parsed) updateData.responseNote = parsed.responseNote;
  } else if (action === "start") {
    updateData.status = "IN_PROGRESS";
    updateData.startedAt = now;
  } else if (action === "complete") {
    updateData.status = "COMPLETED";
    updateData.completedAt = now;
  } else if (action === "cancel") {
    updateData.status = "CANCELLED";
    updateData.cancelledAt = now;
    if ("cancellationReason" in parsed) updateData.cancellationReason = parsed.cancellationReason;
  } else if (action === "dispute") {
    updateData.status = "DISPUTED";
    if ("disputeReason" in parsed) updateData.disputeReason = parsed.disputeReason;
  }

  const updated = await db.matchmakingRequest.update({ where: { id: requestId }, data: updateData });
  return NextResponse.json({ request: updated });
}
