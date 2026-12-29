import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

type Params = { params: Promise<{ slug: string }> };

export async function GET(_req: NextRequest, { params }: Params) {
  const { slug } = await params;

  const page = await db.siteContent.findUnique({
    where: { slug, isPublished: true },
    select: { slug: true, title: true, body: true, metaTitle: true, metaDesc: true, updatedAt: true },
  });

  if (!page) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ page });
}
