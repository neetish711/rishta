import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { z } from "zod";
import { PostType, PostVisibility } from "@prisma/client";

type Params = { params: Promise<{ communityId: string }> };

const createSchema = z.object({
  content: z.string().min(1).max(5000),
  type: z.nativeEnum(PostType).default("TEXT"),
  visibility: z.nativeEnum(PostVisibility).default("COMMUNITY_MEMBERS"),
  imageUrls: z.array(z.string().url()).max(10).optional(),
});

async function getApprovedMembership(communityId: string, userId: string) {
  return db.communityMembership.findUnique({
    where: { communityId_userId: { communityId, userId }, status: "APPROVED" },
  });
}

export async function GET(req: NextRequest, { params }: Params) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

  const { communityId } = await params;
  const { searchParams } = new URL(req.url);
  const cursor = searchParams.get("cursor");
  const take = 20;

  const membership = await getApprovedMembership(communityId, session.user.id);
  const isAdmin = !!(await db.communityAdmin.findUnique({ where: { communityId_userId: { communityId, userId: session.user.id } } }));

  const posts = await db.communityPost.findMany({
    where: {
      communityId,
      isDeleted: false,
      ...(membership ? {} : { visibility: "EVERYONE" }),
    },
    orderBy: [{ isPinned: "desc" }, { createdAt: "desc" }],
    take: take + 1,
    ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
    include: {
      author: { select: { id: true, name: true, image: true } },
      _count: { select: { comments: { where: { isDeleted: false } }, reactions: true } },
      reactions: { where: { userId: session.user.id }, select: { type: true } },
    },
  });

  const hasMore = posts.length > take;
  const items = hasMore ? posts.slice(0, take) : posts;

  return NextResponse.json({
    posts: items,
    nextCursor: hasMore ? items[items.length - 1].id : null,
    isAdmin,
    isMember: !!membership,
  });
}

export async function POST(req: NextRequest, { params }: Params) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

  const { communityId } = await params;

  const membership = await getApprovedMembership(communityId, session.user.id);
  if (!membership) {
    return NextResponse.json({ error: "You must be an approved member to post." }, { status: 403 });
  }

  const body = await req.json();
  const data = createSchema.parse(body);

  // Only admins can pin or post ANNOUNCEMENTs
  if (data.type === "ANNOUNCEMENT") {
    const isAdmin = await db.communityAdmin.findUnique({ where: { communityId_userId: { communityId, userId: session.user.id } } });
    if (!isAdmin) return NextResponse.json({ error: "Only community admins can create announcements." }, { status: 403 });
  }

  const post = await db.communityPost.create({
    data: {
      communityId,
      authorId: session.user.id,
      type: data.type,
      content: data.content,
      visibility: data.visibility,
      imageUrls: data.imageUrls ? JSON.stringify(data.imageUrls) : null,
    },
    include: {
      author: { select: { id: true, name: true, image: true } },
    },
  });

  return NextResponse.json({ post }, { status: 201 });
}
