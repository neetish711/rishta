import { NextRequest, NextResponse } from "next/server";
import { writeFile, mkdir, unlink } from "fs/promises";
import { join } from "path";
import { randomUUID } from "crypto";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { hasProfilePermission, createAuditLog } from "@/lib/permissions";
import { PermissionType } from "@prisma/client";

// TODO: For production, replace local disk writes with S3/cloud storage uploads.

const ALLOWED_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
type AllowedMime = (typeof ALLOWED_MIME_TYPES)[number];

const MIME_TO_EXT: Record<AllowedMime, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

// Magic bytes for file type validation
const MAGIC_BYTES: Array<{ mime: AllowedMime; bytes: number[]; offset: number }> = [
  { mime: "image/jpeg", bytes: [0xff, 0xd8, 0xff], offset: 0 },
  { mime: "image/png", bytes: [0x89, 0x50, 0x4e, 0x47], offset: 0 },
  { mime: "image/webp", bytes: [0x52, 0x49, 0x46, 0x46], offset: 0 }, // RIFF header; we also check offset 8 for WEBP
];

function validateMagicBytes(buffer: Buffer, declaredMime: string): boolean {
  if (declaredMime === "image/jpeg") {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (declaredMime === "image/png") {
    return (
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47
    );
  }
  if (declaredMime === "image/webp") {
    // RIFF....WEBP
    const isRiff =
      buffer[0] === 0x52 &&
      buffer[1] === 0x49 &&
      buffer[2] === 0x46 &&
      buffer[3] === 0x46;
    const isWebp =
      buffer[8] === 0x57 &&
      buffer[9] === 0x45 &&
      buffer[10] === 0x42 &&
      buffer[11] === 0x50;
    return isRiff && isWebp;
  }
  return false;
}

// POST /api/profiles/[profileId]/photos — upload a new photo
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ profileId: string }> }
) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
  }

  const { profileId } = await params;

  const canManage = await hasProfilePermission(
    session.user.id,
    profileId,
    PermissionType.MANAGE_PHOTOS
  );
  if (!canManage) {
    return NextResponse.json(
      { error: "No permission to manage photos for this profile" },
      { status: 403 }
    );
  }

  // Check current photo count (max 5)
  const existingCount = await db.profilePhoto.count({ where: { profileId } });
  if (existingCount >= 5) {
    return NextResponse.json(
      { error: "Maximum of 5 photos allowed per profile" },
      { status: 400 }
    );
  }

  let formData: FormData;
  try {
    formData = await req.formData();
  } catch {
    return NextResponse.json({ error: "Invalid multipart form data" }, { status: 400 });
  }

  const file = formData.get("photo");
  if (!file || !(file instanceof File)) {
    return NextResponse.json(
      { error: "No photo file provided. Use field name 'photo'." },
      { status: 400 }
    );
  }

  // Validate Content-Type (from the file part)
  const mimeType = file.type;
  if (!ALLOWED_MIME_TYPES.includes(mimeType as AllowedMime)) {
    return NextResponse.json(
      { error: "Invalid file type. Only JPEG, PNG, and WebP images are allowed." },
      { status: 400 }
    );
  }

  // Validate file size (max 5 MB)
  const MAX_SIZE = 5 * 1024 * 1024;
  if (file.size > MAX_SIZE) {
    return NextResponse.json(
      { error: "File too large. Maximum size is 5 MB." },
      { status: 400 }
    );
  }

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  // Validate magic bytes
  if (!validateMagicBytes(buffer, mimeType)) {
    return NextResponse.json(
      { error: "File content does not match the declared image type." },
      { status: 400 }
    );
  }

  // Generate a safe, random filename — never trust the original filename
  const ext = MIME_TO_EXT[mimeType as AllowedMime];
  const filename = `${randomUUID()}.${ext}`;

  // Build paths
  const profileDir = join(process.cwd(), "public", "uploads", "profiles", profileId);
  const storagePath = join(profileDir, filename);
  const publicUrl = `/uploads/profiles/${profileId}/${filename}`;

  // Ensure directory exists
  await mkdir(profileDir, { recursive: true });

  // Write file to disk
  await writeFile(storagePath, buffer);

  // If this is the first photo, mark it as primary
  const isPrimary = existingCount === 0;

  // Persist to database
  const photo = await db.profilePhoto.create({
    data: {
      profileId,
      url: publicUrl,
      storagePath,
      isPrimary,
      uploadedBy: session.user.id,
    },
  });

  await createAuditLog({
    userId: session.user.id,
    action: "PHOTO_UPLOADED",
    entityType: "ProfilePhoto",
    entityId: photo.id,
    newValues: { profileId, url: publicUrl, isPrimary },
    ipAddress: req.headers.get("x-forwarded-for") ?? undefined,
    userAgent: req.headers.get("user-agent") ?? undefined,
  });

  return NextResponse.json({ photo }, { status: 201 });
}

// DELETE /api/profiles/[profileId]/photos — delete a photo
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ profileId: string }> }
) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
  }

  const { profileId } = await params;

  const canManage = await hasProfilePermission(
    session.user.id,
    profileId,
    PermissionType.MANAGE_PHOTOS
  );
  if (!canManage) {
    return NextResponse.json(
      { error: "No permission to manage photos for this profile" },
      { status: 403 }
    );
  }

  let body: { photoId?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { photoId } = body;
  if (!photoId || typeof photoId !== "string") {
    return NextResponse.json({ error: "photoId is required" }, { status: 400 });
  }

  // Confirm the photo belongs to this profile
  const photo = await db.profilePhoto.findUnique({ where: { id: photoId } });
  if (!photo || photo.profileId !== profileId) {
    return NextResponse.json({ error: "Photo not found" }, { status: 404 });
  }

  // Delete file from disk (ignore errors if file is already gone)
  try {
    await unlink(photo.storagePath);
  } catch {
    // File may already be missing — continue with DB cleanup
  }

  // Delete DB record
  await db.profilePhoto.delete({ where: { id: photoId } });

  // If the deleted photo was primary, promote the next photo to primary
  if (photo.isPrimary) {
    const nextPhoto = await db.profilePhoto.findFirst({
      where: { profileId },
      orderBy: { uploadedAt: "asc" },
    });
    if (nextPhoto) {
      await db.profilePhoto.update({
        where: { id: nextPhoto.id },
        data: { isPrimary: true },
      });
    }
  }

  await createAuditLog({
    userId: session.user.id,
    action: "PHOTO_DELETED",
    entityType: "ProfilePhoto",
    entityId: photoId,
    oldValues: { profileId, url: photo.url },
    ipAddress: req.headers.get("x-forwarded-for") ?? undefined,
    userAgent: req.headers.get("user-agent") ?? undefined,
  });

  return NextResponse.json({ success: true });
}

// PATCH /api/profiles/[profileId]/photos — set primary photo
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ profileId: string }> }
) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
  }

  const { profileId } = await params;

  const canManage = await hasProfilePermission(
    session.user.id,
    profileId,
    PermissionType.MANAGE_PHOTOS
  );
  if (!canManage) {
    return NextResponse.json(
      { error: "No permission to manage photos for this profile" },
      { status: 403 }
    );
  }

  let body: { photoId?: string; action?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { photoId, action } = body;

  if (!photoId || typeof photoId !== "string") {
    return NextResponse.json({ error: "photoId is required" }, { status: 400 });
  }
  if (action !== "set_primary") {
    return NextResponse.json(
      { error: "Invalid action. Use action: 'set_primary'." },
      { status: 400 }
    );
  }

  // Confirm the photo belongs to this profile
  const photo = await db.profilePhoto.findUnique({ where: { id: photoId } });
  if (!photo || photo.profileId !== profileId) {
    return NextResponse.json({ error: "Photo not found" }, { status: 404 });
  }

  // Clear all primary flags, then set the target
  await db.profilePhoto.updateMany({
    where: { profileId },
    data: { isPrimary: false },
  });
  const updated = await db.profilePhoto.update({
    where: { id: photoId },
    data: { isPrimary: true },
  });

  await createAuditLog({
    userId: session.user.id,
    action: "PHOTO_SET_PRIMARY",
    entityType: "ProfilePhoto",
    entityId: photoId,
    newValues: { profileId, isPrimary: true },
    ipAddress: req.headers.get("x-forwarded-for") ?? undefined,
    userAgent: req.headers.get("user-agent") ?? undefined,
  });

  return NextResponse.json({ photo: updated });
}
