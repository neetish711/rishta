import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { createAuditLog } from "@/lib/permissions";
import { z } from "zod";

const updateSchema = z.object({
  action: z.enum(["activate", "suspend", "restore", "deactivate"]),
  reason: z.string().optional(),
});

type RouteContext = { params: Promise<{ profileId: string }> };

export async function PATCH(req: NextRequest, { params }: RouteContext) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

  const isAdmin = await db.userRole.findFirst({
    where: { userId: session.user.id, role: "PLATFORM_ADMIN", isActive: true },
  });
  if (!isAdmin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { profileId } = await params;

  let body: unknown;
  let action: "activate" | "suspend" | "restore" | "deactivate";
  let reason: string | undefined;
  try {
    body = await req.json();
    const parsed = updateSchema.parse(body);
    action = parsed.action;
    reason = parsed.reason;
  } catch {
    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  }

  const statusMap = {
    activate: "ACTIVE",
    suspend: "SUSPENDED",
    restore: "ACTIVE",
    deactivate: "INACTIVE",
  } as const;

  const updated = await db.matrimonialProfile.update({
    where: { id: profileId },
    data: { status: statusMap[action] },
    select: { id: true, status: true, displayName: true },
  });

  await createAuditLog({
    userId: session.user.id,
    action: `ADMIN_PROFILE_${action.toUpperCase()}`,
    entityType: "MatrimonialProfile",
    entityId: profileId,
    newValues: { status: statusMap[action], reason },
    ipAddress: req.headers.get("x-forwarded-for") ?? undefined,
  });

  return NextResponse.json({ status: updated.status });
}
