import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { z } from "zod";

const createSchema = z.object({
  slug: z.string().min(1).max(60).regex(/^[a-z0-9-]+$/),
  title: z.string().min(1).max(200),
  body: z.string().min(1),
  metaTitle: z.string().max(200).optional().nullable(),
  metaDesc: z.string().max(300).optional().nullable(),
  isPublished: z.boolean().optional(),
});

async function requireAdmin(req: NextRequest) {
  const session = await auth();
  if (!session) return null;
  const role = await db.userRole.findFirst({
    where: { userId: session.user.id, role: "PLATFORM_ADMIN", isActive: true },
  });
  return role ? session : null;
}

export async function GET(req: NextRequest) {
  const session = await requireAdmin(req);
  if (!session) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const pages = await db.siteContent.findMany({ orderBy: { slug: "asc" } });
  return NextResponse.json({ pages });
}

export async function POST(req: NextRequest) {
  const session = await requireAdmin(req);
  if (!session) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json();
  const data = createSchema.parse(body);

  const existing = await db.siteContent.findUnique({ where: { slug: data.slug } });
  if (existing) return NextResponse.json({ error: "A page with this slug already exists" }, { status: 409 });

  const page = await db.siteContent.create({
    data: { ...data, updatedBy: session.user.id },
  });

  return NextResponse.json({ page }, { status: 201 });
}
