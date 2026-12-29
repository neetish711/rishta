import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { randomBytes } from "crypto";
import { sendEmail } from "@/lib/notifications";
import { rateLimit, getRateLimitKey } from "@/lib/rate-limit";

// POST — send/resend verification email
export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

  const rl = await rateLimit(getRateLimitKey("verify-email", session.user.id), 3, 60 * 60);
  if (!rl.success) {
    return NextResponse.json({ error: "Too many verification emails sent. Please wait an hour." }, { status: 429 });
  }

  const user = await db.user.findUnique({
    where: { id: session.user.id },
    select: { email: true, emailVerified: true },
  });

  if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

  if (user.emailVerified) {
    return NextResponse.json({ message: "Email already verified" });
  }

  // Delete any existing verification tokens for this user
  await db.verificationToken.deleteMany({
    where: { identifier: `verify:${session.user.id}` },
  });

  const token = randomBytes(32).toString("hex");
  const expires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

  await db.verificationToken.create({
    data: {
      identifier: `verify:${session.user.id}`,
      token,
      expires,
    },
  });

  const verifyUrl = `${process.env.NEXTAUTH_URL ?? "http://localhost:3000"}/verify-email?token=${token}&userId=${session.user.id}`;

  await sendEmail({
    to: user.email,
    subject: "Verify your Rishta email address",
    text: `Please verify your email by visiting: ${verifyUrl}\n\nThis link expires in 24 hours.`,
    html: `<p>Please <a href="${verifyUrl}">click here to verify your email address</a>.</p><p>This link expires in 24 hours.</p>`,
  });

  return NextResponse.json({ message: "Verification email sent" });
}

// GET — verify via token
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const token = searchParams.get("token");
  const userId = searchParams.get("userId");

  if (!token || !userId) {
    return NextResponse.json({ error: "Missing token or userId" }, { status: 400 });
  }

  const record = await db.verificationToken.findUnique({
    where: { identifier_token: { identifier: `verify:${userId}`, token } },
  });

  if (!record) {
    return NextResponse.json({ error: "Invalid or expired verification token" }, { status: 400 });
  }

  if (record.expires < new Date()) {
    await db.verificationToken.delete({
      where: { identifier_token: { identifier: `verify:${userId}`, token } },
    });
    return NextResponse.json({ error: "Verification link has expired. Please request a new one." }, { status: 400 });
  }

  await db.user.update({
    where: { id: userId },
    data: { emailVerified: new Date() },
  });

  await db.verificationToken.delete({
    where: { identifier_token: { identifier: `verify:${userId}`, token } },
  });

  return NextResponse.json({ success: true });
}
