import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

// Public matchmaker discovery endpoint — no auth required for browsing
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const state = searchParams.get("state");
  const city = searchParams.get("city");
  const language = searchParams.get("language");
  const minRating = parseFloat(searchParams.get("minRating") ?? "0") || 0;
  const verifiedOnly = searchParams.get("verified") === "true";
  const page = Math.max(1, parseInt(searchParams.get("page") ?? "1", 10));
  const take = 20;

  const matchmakers = await db.matchmakerProfile.findMany({
    where: {
      status: "ACTIVE",
      ...(verifiedOnly ? { isVerified: true } : {}),
      ...(minRating > 0 ? { averageRating: { gte: minRating } } : {}),
      ...(state || city ? {
        serviceAreasList: {
          some: {
            ...(state ? { state: { contains: state } } : {}),
            ...(city ? { city: { contains: city } } : {}),
          },
        },
      } : {}),
      ...(language ? { languages: { contains: language } } : {}),
    },
    orderBy: [{ isVerified: "desc" }, { averageRating: "desc" }, { totalCompletedRequests: "desc" }],
    skip: (page - 1) * take,
    take: take + 1,
    include: {
      serviceAreasList: { select: { state: true, city: true } },
      services: { where: { isActive: true }, select: { id: true, title: true, priceInr: true, durationDays: true } },
      kycDocuments: { where: { status: "APPROVED" }, select: { type: true } },
    },
  });

  const hasMore = matchmakers.length > take;
  return NextResponse.json({
    matchmakers: hasMore ? matchmakers.slice(0, take) : matchmakers,
    hasMore,
  });
}
