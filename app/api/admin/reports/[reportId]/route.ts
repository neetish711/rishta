import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { createAuditLog } from "@/lib/permissions";
import { z } from "zod";

const updateSchema = z.object({
  action: z.enum(["review", "resolve", "dismiss"]),
  adminNotes: z.string().max(2000).optional(),
});

type RouteContext = { params: Promise<{ reportId: string }> };

export async function PATCH(req: NextRequest, { params }: RouteContext) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

  const isAdmin = await db.userRole.findFirst({
    where: { userId: session.user.id, role: "PLATFORM_ADMIN", isActive: true },
  });
  if (!isAdmin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { reportId } = await params;
  const body = await req.json();
  const { action, adminNotes } = updateSchema.parse(body);

  const statusMap = {
    review: "UNDER_REVIEW",
    resolve: "RESOLVED",
    dismiss: "DISMISSED",
  } as const;

  const report = await db.report.update({
    where: { id: reportId },
    data: {
      status: statusMap[action],
      resolution: adminNotes ?? undefined,
      resolvedBy: action !== "review" ? session.user.id : undefined,
      resolvedAt: action !== "review" ? new Date() : undefined,
    },
  });

  await createAuditLog({
    userId: session.user.id,
    action: `REPORT_${action.toUpperCase()}`,
    entityType: "Report",
    entityId: reportId,
    ipAddress: req.headers.get("x-forwarded-for") ?? undefined,
  });

  return NextResponse.json({ report });
}
