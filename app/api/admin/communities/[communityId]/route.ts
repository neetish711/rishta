import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { createAuditLog } from "@/lib/permissions";
import { z } from "zod";

const updateSchema = z.object({
  action: z.enum(["verify", "activate", "deactivate"]),
});

type RouteContext = { params: Promise<{ communityId: string }> };

export async function PATCH(req: NextRequest, { params }: RouteContext) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

  const isAdmin = await db.userRole.findFirst({
    where: { userId: session.user.id, role: "PLATFORM_ADMIN", isActive: true },
  });
  if (!isAdmin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { communityId } = await params;
  const body = await req.json();
  const { action } = updateSchema.parse(body);

  const data: Record<string, unknown> = {};
  if (action === "verify") {
    data.isVerified = true;
    data.verifiedAt = new Date();
    data.isActive = true;
  } else if (action === "activate") {
    data.isActive = true;
  } else if (action === "deactivate") {
    data.isActive = false;
  }

  const updated = await db.community.update({
    where: { id: communityId },
    data,
    select: { id: true, name: true, isActive: true, isVerified: true },
  });

  await createAuditLog({
    userId: session.user.id,
    action: `ADMIN_COMMUNITY_${action.toUpperCase()}`,
    entityType: "Community",
    entityId: communityId,
    ipAddress: req.headers.get("x-forwarded-for") ?? undefined,
  });

  return NextResponse.json(updated);
}
