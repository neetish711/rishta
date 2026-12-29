import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { z } from "zod";

type Params = { params: Promise<{ communityId: string; postId: string }> };

const createSchema = z.object({
  content: z.string().min(1).max(2000),
  parentId: z.string().cuid().optional(),
});

export async function GET(req: NextRequest, { params }: Params) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

  const { communityId, postId } = await params;
  const { searchParams } = new URL(req.url);
  const cursor = searchParams.get("cursor");
  const take = 30;

  // Verify post exists
  const post = await db.communityPost.findUnique({ where: { id: postId, communityId, isDeleted: false } });
  if (!post) return NextResponse.json({ error: "Post not found" }, { status: 404 });

  // Top-level comments only; include one level of replies
  const comments = await db.postComment.findMany({
    where: { postId, parentId: null, isDeleted: false },
    orderBy: { createdAt: "asc" },
    take: take + 1,
    ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
    include: {
      author: { select: { id: true, name: true, image: true } },
      replies: {
        where: { isDeleted: false },
        orderBy: { createdAt: "asc" },
        include: { author: { select: { id: true, name: true, image: true } } },
      },
    },
  });

  const hasMore = comments.length > take;
  return NextResponse.json({
    comments: hasMore ? comments.slice(0, take) : comments,
    nextCursor: hasMore ? comments[take - 1].id : null,
  });
}

export async function POST(req: NextRequest, { params }: Params) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

  const { communityId, postId } = await params;

  // Must be approved member
  const membership = await db.communityMembership.findUnique({
    where: { communityId_userId: { communityId, userId: session.user.id }, status: "APPROVED" },
  });
  if (!membership) return NextResponse.json({ error: "You must be a member to comment." }, { status: 403 });

  const post = await db.communityPost.findUnique({ where: { id: postId, communityId, isDeleted: false } });
  if (!post) return NextResponse.json({ error: "Post not found" }, { status: 404 });

  const body = await req.json();
  const data = createSchema.parse(body);

  // If replying, verify parent exists in same post
  if (data.parentId) {
    const parent = await db.postComment.findUnique({ where: { id: data.parentId, postId, isDeleted: false } });
    if (!parent) return NextResponse.json({ error: "Parent comment not found" }, { status: 404 });
  }

  const comment = await db.postComment.create({
    data: {
      postId,
      authorId: session.user.id,
      content: data.content,
      parentId: data.parentId,
    },
    include: {
      author: { select: { id: true, name: true, image: true } },
    },
  });

  return NextResponse.json({ comment }, { status: 201 });
}
