import { db } from "@/lib/db";
import { PermissionType, RoleType } from "@prisma/client";

// Check if a user has a specific platform role
export async function hasRole(userId: string, role: RoleType): Promise<boolean> {
  const userRole = await db.userRole.findFirst({
    where: { userId, role, isActive: true },
  });
  return !!userRole;
}

export async function getUserRoles(userId: string): Promise<RoleType[]> {
  const roles = await db.userRole.findMany({
    where: { userId, isActive: true },
    select: { role: true },
  });
  return roles.map((r) => r.role);
}

export async function isPlatformAdmin(userId: string): Promise<boolean> {
  return hasRole(userId, RoleType.PLATFORM_ADMIN);
}

// Check if a user has permission to manage a specific profile
export async function hasProfilePermission(
  userId: string,
  profileId: string,
  permission: PermissionType
): Promise<boolean> {
  // Profile owner has all permissions
  const profile = await db.matrimonialProfile.findUnique({
    where: { id: profileId },
    select: { ownerId: true },
  });

  if (!profile) return false;
  if (profile.ownerId === userId) return true;

  // Check active manager permissions
  const grant = await db.profileManager.findFirst({
    where: {
      profileId,
      managerId: userId,
      isActive: true,
    },
    include: {
      permissions: {
        where: { permission, isActive: true },
      },
    },
  });

  return !!(grant && grant.permissions.length > 0);
}

// Get all active permissions a manager has for a profile
export async function getProfilePermissions(
  userId: string,
  profileId: string
): Promise<PermissionType[]> {
  const profile = await db.matrimonialProfile.findUnique({
    where: { id: profileId },
    select: { ownerId: true },
  });

  if (!profile) return [];

  // Owner has all permissions
  if (profile.ownerId === userId) {
    return Object.values(PermissionType);
  }

  const manager = await db.profileManager.findFirst({
    where: { profileId, managerId: userId, isActive: true },
    include: {
      permissions: { where: { isActive: true } },
    },
  });

  if (!manager) return [];
  return manager.permissions.map((p) => p.permission);
}

// Check if user can view a profile (respects visibility and blocks)
export async function canViewProfile(viewerId: string | null, profileId: string): Promise<boolean> {
  const profile = await db.matrimonialProfile.findUnique({
    where: { id: profileId },
    select: {
      status: true,
      ownerId: true,
      profileVisibility: true,
      consentGiven: true,
    },
  });

  if (!profile) return false;

  // Owner can always view
  if (viewerId && profile.ownerId === viewerId) return true;

  // Platform admin
  if (viewerId) {
    const isAdmin = await isPlatformAdmin(viewerId);
    if (isAdmin) return true;

    // Managers can view their profiles
    const manager = await db.profileManager.findFirst({
      where: { profileId, managerId: viewerId, isActive: true },
    });
    if (manager) return true;
  }

  // Non-active profiles are not visible to others
  if (profile.status !== "ACTIVE") return false;
  if (!profile.consentGiven) return false;

  // Visibility check
  if (profile.profileVisibility === "PRIVATE") return false;
  if (profile.profileVisibility === "MEMBERS_ONLY" && !viewerId) return false;

  // Check blocks
  if (viewerId) {
    const block = await db.block.findFirst({
      where: {
        OR: [
          { initiatorId: viewerId, targetId: profile.ownerId },
          { initiatorId: profile.ownerId, targetId: viewerId },
        ],
      },
    });
    if (block) return false;
  }

  return true;
}

// Audit log helper
export async function createAuditLog(params: {
  userId?: string;
  action: string;
  entityType: string;
  entityId: string;
  oldValues?: object;
  newValues?: object;
  ipAddress?: string;
  userAgent?: string;
}) {
  await db.auditLog.create({
    data: {
      userId: params.userId,
      action: params.action,
      entityType: params.entityType,
      entityId: params.entityId,
      oldValues: params.oldValues ? JSON.stringify(params.oldValues) : null,
      newValues: params.newValues ? JSON.stringify(params.newValues) : null,
      ipAddress: params.ipAddress,
      userAgent: params.userAgent,
    },
  });
}
