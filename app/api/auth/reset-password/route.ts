import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import bcrypt from "bcryptjs";
import { createAuditLog } from "@/lib/permissions";
import { rateLimit, getRateLimitKey } from "@/lib/rate-limit";

const schema = z.object({
  userId: z.string().min(1),
  token: z.string().min(1),
  newPassword: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
    .regex(/[0-9]/, "Password must contain at least one number")
    .regex(/[^A-Za-z0-9]/, "Password must contain at least one special character"),
});

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") ?? "unknown";
  const rl = await rateLimit(getRateLimitKey("reset-password", ip), 5, 15 * 60);
  if (!rl.success) {
    return NextResponse.json({ error: "Too many attempts. Please wait." }, { status: 429 });
  }

  try {
    const body = await req.json();
    const { userId, token, newPassword } = schema.parse(body);

    const record = await db.verificationToken.findFirst({
      where: {
        identifier: `reset:${userId}`,
        token,
        expires: { gt: new Date() },
      },
    });

    if (!record) {
      return NextResponse.json(
        { error: "Invalid or expired reset link. Please request a new one." },
        { status: 400 }
      );
    }

    const passwordHash = await bcrypt.hash(newPassword, 12);

    await db.user.update({
      where: { id: userId },
      data: { passwordHash },
    });

    // Delete the used token
    await db.verificationToken.delete({
      where: { identifier_token: { identifier: `reset:${userId}`, token } },
    });

    await createAuditLog({
      userId,
      action: "PASSWORD_RESET",
      entityType: "User",
      entityId: userId,
      ipAddress: req.headers.get("x-forwarded-for") ?? undefined,
    });

    return NextResponse.json({ success: true, message: "Password has been reset. You can now sign in." });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Invalid input", details: error.errors }, { status: 400 });
    }
    console.error("[RESET_PASSWORD]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
