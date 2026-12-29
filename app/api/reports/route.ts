import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { z } from "zod";
import { ReportCategory } from "@prisma/client";
import { rateLimit, getRateLimitKey } from "@/lib/rate-limit";

const schema = z.object({
  profileId: z.string().optional(),
  targetUserId: z.string().optional(),
  category: z.nativeEnum(ReportCategory),
  description: z.string().min(10, "Please provide more detail").max(2000),
});

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

  // Rate limit: 5 reports per hour per user
  const rl = await rateLimit(getRateLimitKey("report", session.user.id), 5, 60 * 60);
  if (!rl.success) {
    return NextResponse.json({ error: "Too many reports submitted. Please wait." }, { status: 429 });
  }

  try {
    const body = await req.json();
    const data = schema.parse(body);

    if (!data.profileId && !data.targetUserId) {
      return NextResponse.json({ error: "Must specify either a profile or user to report" }, { status: 400 });
    }

    const report = await db.report.create({
      data: {
        reportedBy: session.user.id,
        profileId: data.profileId,
        targetUserId: data.targetUserId,
        category: data.category,
        description: data.description,
        status: "OPEN",
      },
    });

    return NextResponse.json({ success: true, reportId: report.id }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Invalid input", details: error.errors }, { status: 400 });
    }
    console.error("[REPORT]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

  // Admin only
  const isAdmin = await db.userRole.findFirst({
    where: { userId: session.user.id, role: "PLATFORM_ADMIN", isActive: true },
  });
  if (!isAdmin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status") ?? "OPEN";
  const page = parseInt(searchParams.get("page") ?? "1");
  const limit = 20;

  const [reports, total] = await Promise.all([
    db.report.findMany({
      where: { status: status as "OPEN" | "UNDER_REVIEW" | "RESOLVED" | "DISMISSED" },
      include: {
        reporter: { select: { id: true, name: true, email: true } },
        profile: { select: { id: true, displayName: true } },
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    db.report.count({ where: { status: status as "OPEN" | "UNDER_REVIEW" | "RESOLVED" | "DISMISSED" } }),
  ]);

  return NextResponse.json({ reports, total, page, totalPages: Math.ceil(total / limit) });
}
