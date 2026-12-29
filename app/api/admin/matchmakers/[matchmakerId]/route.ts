import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { createAuditLog } from "@/lib/permissions";
import { z } from "zod";

const updateSchema = z.object({
  action: z.enum(["approve", "reject", "suspend", "reactivate"]),
});

type RouteContext = { params: Promise<{ matchmakerId: string }> };

export async function PATCH(req: NextRequest, { params }: RouteContext) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

  const isAdmin = await db.userRole.findFirst({
    where: { userId: session.user.id, role: "PLATFORM_ADMIN", isActive: true },
  });
  if (!isAdmin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { matchmakerId } = await params;
  const body = await req.json();
  const { action } = updateSchema.parse(body);

  const statusMap = {
    approve: "ACTIVE",
    reject: "REJECTED",
    suspend: "SUSPENDED",
    reactivate: "ACTIVE",
  } as const;

  const updated = await db.matchmakerProfile.update({
    where: { id: matchmakerId },
    data: {
      status: statusMap[action],
      isVerified: action === "approve" ? true : action === "reject" ? false : undefined,
      verifiedAt: action === "approve" ? new Date() : undefined,
      verifiedBy: action === "approve" ? session.user.id : undefined,
    },
  });

  await createAuditLog({
    userId: session.user.id,
    action: `MATCHMAKER_${action.toUpperCase()}`,
    entityType: "MatchmakerProfile",
    entityId: matchmakerId,
    ipAddress: req.headers.get("x-forwarded-for") ?? undefined,
  });

  return NextResponse.json({ status: updated.status, isVerified: updated.isVerified });
}
