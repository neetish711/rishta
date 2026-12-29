import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { z } from "zod";

const areaSchema = z.object({
  country: z.string().max(2).default("IN"),
  state: z.string().max(100).optional(),
  district: z.string().max(100).optional(),
  city: z.string().max(100).optional(),
});

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

  const profile = await db.matchmakerProfile.findUnique({ where: { userId: session.user.id } });
  if (!profile) return NextResponse.json({ error: "No matchmaker profile found" }, { status: 404 });

  const areas = await db.matchmakerServiceArea.findMany({ where: { matchmakerId: profile.id } });
  return NextResponse.json({ areas });
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

  const profile = await db.matchmakerProfile.findUnique({ where: { userId: session.user.id } });
  if (!profile) return NextResponse.json({ error: "No matchmaker profile found" }, { status: 404 });

  const body = await req.json();
  const data = areaSchema.parse(body);

  const count = await db.matchmakerServiceArea.count({ where: { matchmakerId: profile.id } });
  if (count >= 20) return NextResponse.json({ error: "Maximum 20 service areas allowed." }, { status: 422 });

  const area = await db.matchmakerServiceArea.create({ data: { matchmakerId: profile.id, ...data } });
  return NextResponse.json({ area }, { status: 201 });
}

export async function DELETE(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const areaId = searchParams.get("id");
  if (!areaId) return NextResponse.json({ error: "Missing area id" }, { status: 400 });

  const profile = await db.matchmakerProfile.findUnique({ where: { userId: session.user.id } });
  if (!profile) return NextResponse.json({ error: "No matchmaker profile found" }, { status: 404 });

  const area = await db.matchmakerServiceArea.findUnique({ where: { id: areaId, matchmakerId: profile.id } });
  if (!area) return NextResponse.json({ error: "Area not found" }, { status: 404 });

  await db.matchmakerServiceArea.delete({ where: { id: areaId } });
  return NextResponse.json({ success: true });
}
