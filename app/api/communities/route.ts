import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { z } from "zod";
import { slugify } from "@/lib/utils";
import { CommunityCategory, CommunityPrivacy } from "@prisma/client";

const createSchema = z.object({
  name: z.string().min(3).max(100),
  description: z.string().max(1000).optional(),
  category: z.nativeEnum(CommunityCategory).default("OTHER"),
  privacy: z.nativeEnum(CommunityPrivacy).default("PUBLIC"),
  region: z.string().max(100).optional(),
  guidelines: z.string().max(2000).optional(),
  contactEmail: z.string().email().optional().or(z.literal("")),
  website: z.string().url().optional().or(z.literal("")),
});

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category");
  const search = searchParams.get("q");
  const page = Math.max(1, parseInt(searchParams.get("page") ?? "1", 10));
  const take = 24;

  const communities = await db.community.findMany({
    where: {
      isActive: true,
      ...(category ? { category: category as CommunityCategory } : {}),
      ...(search ? { name: { contains: search } } : {}),
    },
    orderBy: [{ isVerified: "desc" }, { createdAt: "desc" }],
    skip: (page - 1) * take,
    take,
    include: {
      _count: { select: { memberships: { where: { status: "APPROVED" } }, posts: { where: { isDeleted: false } } } },
    },
  });

  return NextResponse.json({ communities });
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

  const body = await req.json();
  const data = createSchema.parse(body);

  const baseSlug = slugify(data.name);
  let slug = baseSlug;
  let attempt = 0;
  while (await db.community.findUnique({ where: { slug } })) {
    attempt++;
    slug = `${baseSlug}-${attempt}`;
  }

  const community = await db.community.create({
    data: {
      name: data.name,
      slug,
      description: data.description,
      category: data.category,
      privacy: data.privacy,
      region: data.region,
      guidelines: data.guidelines,
      contactEmail: data.contactEmail || undefined,
      website: data.website || undefined,
      membershipType: data.privacy === "PUBLIC" ? "OPEN" : "APPROVAL",
      createdBy: session.user.id,
    },
  });

  // Creator is automatically an admin
  await db.communityAdmin.create({
    data: { communityId: community.id, userId: session.user.id, role: "ADMIN" },
  });

  // Auto-approve creator as member
  await db.communityMembership.create({
    data: { communityId: community.id, userId: session.user.id, status: "APPROVED", reviewedAt: new Date(), reviewedBy: session.user.id },
  });

  return NextResponse.json({ community }, { status: 201 });
}
