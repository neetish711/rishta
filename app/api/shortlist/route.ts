import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

  const items = await db.shortlist.findMany({
    where: { userId: session.user.id },
    include: {
      profile: {
        select: {
          id: true,
          displayName: true,
          dateOfBirth: true,
          gender: true,
          currentCity: true,
          currentState: true,
          highestEducation: true,
          occupation: true,
          heightCm: true,
          status: true,
          photos: { where: { isPrimary: true }, take: 1, select: { url: true } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  // Filter only active profiles
  const active = items.filter((i) => i.profile.status === "ACTIVE");

  return NextResponse.json({ shortlist: active });
}
