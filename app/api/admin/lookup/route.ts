import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { z } from "zod";

const addValueSchema = z.object({
  categoryCode: z.string().min(1),
  code: z.string().min(1).max(50),
  label: z.string().min(1).max(100),
  parentCode: z.string().optional(),
  sortOrder: z.number().int().optional(),
});

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user.roles.includes("PLATFORM_ADMIN")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const categories = await db.lookupCategory.findMany({
    orderBy: { sortOrder: "asc" },
    include: {
      _count: { select: { values: { where: { isActive: true } } } },
    },
  });

  return NextResponse.json({ categories });
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user.roles.includes("PLATFORM_ADMIN")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const data = addValueSchema.parse(body);

  const category = await db.lookupCategory.findUnique({ where: { code: data.categoryCode.toUpperCase() } });
  if (!category) return NextResponse.json({ error: "Category not found" }, { status: 404 });

  const value = await db.lookupValue.create({
    data: {
      categoryId: category.id,
      code: data.code.toUpperCase().replace(/\s+/g, "_"),
      label: data.label,
      parentCode: data.parentCode,
      sortOrder: data.sortOrder ?? 0,
      approvedBy: session.user.id,
    },
  });

  return NextResponse.json({ value }, { status: 201 });
}
