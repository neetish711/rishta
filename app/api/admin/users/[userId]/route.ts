import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { createAuditLog } from "@/lib/permissions";
import { z } from "zod";

const updateSchema = z.object({
  action: z.enum(["suspend", "reinstate", "verify_email"]).optional(),
});

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ userId: string }> }
) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

  const isAdmin = await db.userRole.findFirst({
    where: { userId: session.user.id, role: "PLATFORM_ADMIN", isActive: true },
  });
  if (!isAdmin) return NextResponse.json({ error: "Requires PLATFORM_ADMIN role" }, { status: 403 });

  const { userId } = await params;
  const body = await req.json();

  // Also accept `status` for backwards compat from the UI component
  const rawAction = body.action ?? (body.status === "SUSPENDED" ? "suspend" : body.status === "ACTIVE" ? "reinstate" : undefined);
  const { action } = updateSchema.parse({ action: rawAction });

  if (!action) return NextResponse.json({ error: "No action provided" }, { status: 400 });

  // Cannot suspend self
  if (userId === session.user.id && action === "suspend") {
    return NextResponse.json({ error: "Cannot suspend your own account" }, { status: 400 });
  }

  let updateData: Record<string, unknown> = {};
  let auditAction = "";

  if (action === "suspend") {
    updateData = { isSuspended: true, suspendedAt: new Date(), suspendedBy: session.user.id };
    auditAction = "USER_SUSPENDED";
  } else if (action === "reinstate") {
    updateData = { isSuspended: false, isActive: true, suspendedAt: null, suspendedBy: null, suspendReason: null };
    auditAction = "USER_REINSTATED";
  } else if (action === "verify_email") {
    updateData = { emailVerified: new Date() };
    auditAction = "USER_EMAIL_VERIFIED";
  }

  const updated = await db.user.update({
    where: { id: userId },
    data: updateData,
  });

  await createAuditLog({
    userId: session.user.id,
    action: auditAction,
    entityType: "User",
    entityId: userId,
    ipAddress: req.headers.get("x-forwarded-for") ?? undefined,
  });

  return NextResponse.json({ success: true, userId: updated.id });
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ userId: string }> }
) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

  const isAdmin = await db.userRole.findFirst({
    where: { userId: session.user.id, role: "PLATFORM_ADMIN", isActive: true },
  });
  if (!isAdmin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { userId } = await params;
  const user = await db.user.findUnique({
    where: { id: userId },
    include: {
      roles: true,
      ownedProfiles: { select: { id: true, status: true, displayName: true } },
    },
  });

  if (!user) return NextResponse.json({ error: "Not found" }, { status: 404 });

  // Never expose passwordHash
  const { passwordHash: _, ...safeUser } = user;
  return NextResponse.json({ user: safeUser });
}
