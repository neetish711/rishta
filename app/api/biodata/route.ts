import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { z } from "zod";
import { randomBytes } from "crypto";

const createSchema = z.object({
  profileId: z.string().cuid(),
  templateId: z.string().cuid(),
  includedFields: z.array(z.string()).min(1),
  shareable: z.boolean().default(false),
  expiresInDays: z.number().int().min(1).max(365).optional(),
});

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

  const exports = await db.biodataExport.findMany({
    where: { profile: { ownerId: session.user.id } },
    orderBy: { createdAt: "desc" },
    include: {
      template: { select: { code: true, name: true } },
      profile: { select: { id: true } },
    },
  });

  return NextResponse.json({ exports });
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

  const body = await req.json();
  const data = createSchema.parse(body);

  // Verify profile ownership
  const profile = await db.matrimonialProfile.findUnique({
    where: { id: data.profileId, ownerId: session.user.id },
  });
  if (!profile) return NextResponse.json({ error: "Profile not found" }, { status: 404 });

  const template = await db.biodataTemplate.findUnique({ where: { id: data.templateId, isActive: true } });
  if (!template) return NextResponse.json({ error: "Template not found" }, { status: 404 });

  let shareToken: string | undefined;
  let shareExpiry: Date | undefined;
  if (data.shareable) {
    shareToken = randomBytes(16).toString("hex");
    shareExpiry = data.expiresInDays
      ? new Date(Date.now() + data.expiresInDays * 86400_000)
      : new Date(Date.now() + 30 * 86400_000); // 30 day default
  }

  const exported = await db.biodataExport.create({
    data: {
      profileId: data.profileId,
      templateId: data.templateId,
      includedFields: JSON.stringify(data.includedFields),
      shareToken,
      shareExpiry,
    },
    include: { template: { select: { code: true, name: true } } },
  });

  return NextResponse.json({ export: exported }, { status: 201 });
}
