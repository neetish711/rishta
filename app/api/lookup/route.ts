import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category");
  const parentCode = searchParams.get("parent");

  if (!category) {
    // Return all active categories
    const categories = await db.lookupCategory.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
    });
    return NextResponse.json({ categories });
  }

  const cat = await db.lookupCategory.findUnique({
    where: { code: category.toUpperCase() },
  });

  if (!cat) return NextResponse.json({ error: "Category not found" }, { status: 404 });

  const values = await db.lookupValue.findMany({
    where: {
      categoryId: cat.id,
      isActive: true,
      ...(parentCode ? { parentCode: parentCode.toUpperCase() } : {}),
    },
    orderBy: { sortOrder: "asc" },
    select: { code: true, label: true, parentCode: true, metadata: true },
  });

  return NextResponse.json({ category: cat.code, values });
}
