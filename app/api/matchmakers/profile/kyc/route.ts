import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { z } from "zod";
import { KYCDocumentType } from "@prisma/client";

const submitSchema = z.object({
  type: z.nativeEnum(KYCDocumentType),
  documentUrl: z.string().url("Document URL is required"),
  storagePath: z.string().optional(),
});

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

  const profile = await db.matchmakerProfile.findUnique({ where: { userId: session.user.id } });
  if (!profile) return NextResponse.json({ error: "No matchmaker profile found" }, { status: 404 });

  const documents = await db.matchmakerKYCDocument.findMany({
    where: { matchmakerId: profile.id },
    orderBy: { submittedAt: "desc" },
  });

  return NextResponse.json({ documents });
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

  const profile = await db.matchmakerProfile.findUnique({ where: { userId: session.user.id } });
  if (!profile) return NextResponse.json({ error: "No matchmaker profile found" }, { status: 404 });

  const body = await req.json();
  const data = submitSchema.parse(body);

  // If a pending/under-review doc of this type already exists, block resubmission
  const existing = await db.matchmakerKYCDocument.findFirst({
    where: { matchmakerId: profile.id, type: data.type, status: { in: ["PENDING", "UNDER_REVIEW"] } },
  });
  if (existing) {
    return NextResponse.json({ error: "A document of this type is already under review." }, { status: 422 });
  }

  const doc = await db.matchmakerKYCDocument.create({
    data: { matchmakerId: profile.id, ...data },
  });

  return NextResponse.json({ document: doc }, { status: 201 });
}
