import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { z } from "zod";
import { PostVisibility } from "@prisma/client";

type Params = { params: Promise<{ communityId: string; postId: string }> };

const updateSchema = z.object({
  content: z.string().min(1).max(5000).optional(),
  visibility: z.nativeEnum(PostVisibility).optional(),
  isPinned: z.boolean().optional(),
  isDeleted: z.boolean().optional(),
});

export async function GET(req: NextRequest, { params }: Params) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

  const { communityId, postId } = await params;

  const post = await db.communityPost.findUnique({
    where: { id: postId, communityId, isDeleted: false },
    include: {
      author: { select: { id: true, name: true, image: true } },
      _count: { select: { comments: { where: { isDeleted: false } }, reactions: true } },
      reactions: { where: { userId: session.user.id }, select: { type: true } },
    },
  });

  if (!post) return NextResponse.json({ error: "Post not found" }, { status: 404 });

  return NextResponse.json({ post });
}

export async function PATCH(req: NextRequest, { params }: Params) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

  const { communityId, postId } = await params;

  const post = await db.communityPost.findUnique({
    where: { id: postId, communityId, isDeleted: false },
  });
  if (!post) return NextResponse.json({ error: "Post not found" }, { status: 404 });

  const isAuthor = post.authorId === session.user.id;
  const isAdmin = !!(await db.communityAdmin.findUnique({ where: { communityId_userId: { communityId, userId: session.user.id } } }));

  if (!isAuthor && !isAdmin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const data = updateSchema.parse(body);

  // Only admins can pin/unpin or delete others' posts
  if ((data.isPinned !== undefined || data.isDeleted !== undefined) && !isAdmin) {
    return NextResponse.json({ error: "Only community admins can pin or delete posts." }, { status: 403 });
  }

  const updated = await db.communityPost.update({
    where: { id: postId },
    data: {
      ...(data.content !== undefined ? { content: data.content } : {}),
      ...(data.visibility !== undefined ? { visibility: data.visibility } : {}),
      ...(data.isPinned !== undefined ? { isPinned: data.isPinned } : {}),
      ...(data.isDeleted !== undefined ? { isDeleted: data.isDeleted } : {}),
    },
  });

  return NextResponse.json({ post: updated });
}

export async function DELETE(req: NextRequest, { params }: Params) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

  const { communityId, postId } = await params;

  const post = await db.communityPost.findUnique({ where: { id: postId, communityId } });
  if (!post) return NextResponse.json({ error: "Post not found" }, { status: 404 });

  const isAuthor = post.authorId === session.user.id;
  const isAdmin = !!(await db.communityAdmin.findUnique({ where: { communityId_userId: { communityId, userId: session.user.id } } }));

  if (!isAuthor && !isAdmin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  // Soft delete
  await db.communityPost.update({ where: { id: postId }, data: { isDeleted: true } });

  return NextResponse.json({ success: true });
}
