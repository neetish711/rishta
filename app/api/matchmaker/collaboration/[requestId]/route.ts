import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { z } from "zod";

const updateSchema = z.object({
  action: z.enum(["accept", "decline", "withdraw"]),
  responseNote: z.string().max(500).optional(),
});

type RouteContext = { params: Promise<{ requestId: string }> };

export async function PATCH(req: NextRequest, { params }: RouteContext) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

  const { requestId } = await params;

  const mmProfile = await db.matchmakerProfile.findUnique({
    where: { userId: session.user.id },
    select: { id: true },
  });
  if (!mmProfile) return NextResponse.json({ error: "No matchmaker profile" }, { status: 403 });

  const collab = await db.collaborationRequest.findUnique({
    where: { id: requestId },
  });
  if (!collab) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const body = await req.json();
  const { action, responseNote } = updateSchema.parse(body);

  if (action === "accept" || action === "decline") {
    if (collab.receiverId !== mmProfile.id) {
      return NextResponse.json({ error: "Only the receiver can accept or decline" }, { status: 403 });
    }
  }

  if (action === "withdraw") {
    if (collab.requesterId !== mmProfile.id) {
      return NextResponse.json({ error: "Only the requester can withdraw" }, { status: 403 });
    }
  }

  const statusMap = { accept: "ACCEPTED", decline: "REJECTED", withdraw: "WITHDRAWN" } as const;

  const updated = await db.collaborationRequest.update({
    where: { id: requestId },
    data: {
      status: statusMap[action],
      responseNote: responseNote ?? undefined,
      resolvedAt: new Date(),
    },
  });

  return NextResponse.json({ collaboration: updated });
}
