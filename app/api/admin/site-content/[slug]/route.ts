import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { z } from "zod";

const updateSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  body: z.string().min(1).optional(),
  metaTitle: z.string().max(200).optional().nullable(),
  metaDesc: z.string().max(300).optional().nullable(),
  isPublished: z.boolean().optional(),
});

type Params = { params: Promise<{ slug: string }> };

async function requireAdmin(req: NextRequest) {
  const session = await auth();
  if (!session) return null;
  const role = await db.userRole.findFirst({
    where: { userId: session.user.id, role: "PLATFORM_ADMIN", isActive: true },
  });
  return role ? session : null;
}

export async function GET(req: NextRequest, { params }: Params) {
  const session = await requireAdmin(req);
  if (!session) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { slug } = await params;
  const page = await db.siteContent.findUnique({ where: { slug } });
  if (!page) return NextResponse.json({ error: "Not found" }, { status: 404 });

  return NextResponse.json({ page });
}

export async function PATCH(req: NextRequest, { params }: Params) {
  const session = await requireAdmin(req);
  if (!session) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { slug } = await params;
  const existing = await db.siteContent.findUnique({ where: { slug } });
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const body = await req.json();
  const data = updateSchema.parse(body);

  const page = await db.siteContent.update({
    where: { slug },
    data: { ...data, updatedBy: session.user.id },
  });

  await db.auditLog.create({
    data: {
      userId: session.user.id,
      action: "SITE_CONTENT_UPDATED",
      entityType: "SiteContent",
      entityId: page.id,
      newValues: JSON.stringify({ slug, title: data.title }),
      ipAddress: req.headers.get("x-forwarded-for") ?? undefined,
    },
  });

  return NextResponse.json({ page });
}
