import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { sendEmail } from "@/lib/notifications";
import { randomBytes } from "crypto";
import { rateLimit, getRateLimitKey } from "@/lib/rate-limit";

const schema = z.object({
  email: z.string().email(),
});

export async function POST(req: NextRequest) {
  // Rate limit: 3 requests per 15 minutes per IP
  const ip = req.headers.get("x-forwarded-for") ?? req.headers.get("x-real-ip") ?? "unknown";
  const rl = await rateLimit(getRateLimitKey("forgot-password", ip), 3, 15 * 60);
  if (!rl.success) {
    return NextResponse.json(
      { error: "Too many requests. Please wait before trying again." },
      { status: 429, headers: { "Retry-After": String(Math.ceil((rl.resetAt - Date.now()) / 1000)) } }
    );
  }

  try {
    const body = await req.json();
    const { email } = schema.parse(body);

    // Always return success to prevent email enumeration
    const user = await db.user.findUnique({
      where: { email: email.toLowerCase() },
      select: { id: true, email: true, name: true, isActive: true, isSuspended: true },
    });

    if (user && user.isActive && !user.isSuspended) {
      // Delete any existing unexpired token for this user
      await db.verificationToken.deleteMany({
        where: { identifier: `reset:${user.id}` },
      });

      const token = randomBytes(32).toString("hex");
      const expires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

      await db.verificationToken.create({
        data: {
          identifier: `reset:${user.id}`,
          token,
          expires,
        },
      });

      const resetUrl = `${process.env.NEXTAUTH_URL ?? "http://localhost:3000"}/reset-password?token=${token}&userId=${user.id}`;

      await sendEmail({
        to: user.email,
        subject: "Reset your Rishta password",
        text: `Hello ${user.name ?? ""},\n\nYou requested a password reset. Click the link below to reset your password:\n\n${resetUrl}\n\nThis link expires in 1 hour.\n\nIf you did not request this, ignore this email.\n\nRishta Team`,
        html: `<p>Hello ${user.name ?? ""},</p><p>You requested a password reset. <a href="${resetUrl}">Click here to reset your password</a>.</p><p>This link expires in 1 hour.</p><p>If you did not request this, ignore this email.</p>`,
      });
    }

    // Always return the same response to prevent user enumeration
    return NextResponse.json({
      message: "If an account exists with that email, a password reset link has been sent.",
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Invalid email address" }, { status: 400 });
    }
    console.error("[FORGOT_PASSWORD]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
