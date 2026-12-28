import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { createAuditLog } from "@/lib/permissions";

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ profileId: string; managerId: string }> }
) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

  const { profileId, managerId } = await params;

  const profile = await db.matrimonialProfile.findUnique({
    where: { id: profileId },
    select: { ownerId: true },
  });

  if (!profile) return NextResponse.json({ error: "Profile not found" }, { status: 404 });
  if (profile.ownerId !== session.user.id) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const manager = await db.profileManager.findUnique({
    where: { id: managerId },
    select: { id: true, profileId: true, managerId: true },
  });

  if (!manager || manager.profileId !== profileId) {
    return NextResponse.json({ error: "Manager not found" }, { status: 404 });
  }

  // Revoke access
  await db.profileManager.update({
    where: { id: managerId },
    data: { isActive: false, revokedAt: new Date() },
  });

  // Deactivate all permissions
  await db.permissionGrant.updateMany({
    where: { profileManagerId: managerId },
    data: { isActive: false },
  });

  await createAuditLog({
    userId: session.user.id,
    action: "MANAGER_ACCESS_REVOKED",
    entityType: "ProfileManager",
    entityId: managerId,
    newValues: { managerId: manager.managerId, profileId },
    ipAddress: req.headers.get("x-forwarded-for") ?? undefined,
  });

  return NextResponse.json({ success: true });
}
