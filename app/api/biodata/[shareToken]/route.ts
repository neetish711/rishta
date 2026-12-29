import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

type Params = { params: Promise<{ shareToken: string }> };

// Public shareable biodata view — no auth required
export async function GET(req: NextRequest, { params }: Params) {
  const { shareToken } = await params;

  const exported = await db.biodataExport.findUnique({
    where: { shareToken },
    include: {
      template: { select: { code: true, name: true } },
      profile: {
        include: {
          owner: { select: { name: true } },
          fieldVisibilities: true,
        },
      },
    },
  });

  if (!exported) return NextResponse.json({ error: "Biodata not found" }, { status: 404 });

  // Check expiry
  if (exported.shareExpiry && exported.shareExpiry < new Date()) {
    return NextResponse.json({ error: "This biodata link has expired." }, { status: 410 });
  }

  const includedFields = JSON.parse(exported.includedFields) as string[];

  // Build a filtered view of the profile respecting included fields
  const profile = exported.profile;
  const visibilityMap = Object.fromEntries(profile.fieldVisibilities.map((v) => [v.fieldName, v.visibility]));

  // Filter fields that are NOBODY visibility — never expose even on public share links
  const safeFields = includedFields.filter((f) => visibilityMap[f] !== "NOBODY");

  const filteredProfile: Record<string, unknown> = {};
  const allowedKeys = new Set(safeFields);

  const profileData = profile as Record<string, unknown>;
  for (const key of allowedKeys) {
    if (key in profileData) filteredProfile[key] = profileData[key];
  }

  return NextResponse.json({
    template: exported.template,
    ownerName: profile.owner?.name,
    includedFields: safeFields,
    profile: filteredProfile,
  });
}
