import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { z } from "zod";
import { ReactionType } from "@prisma/client";

type Params = { params: Promise<{ communityId: string; postId: string }> };

const schema = z.object({
  type: z.nativeEnum(ReactionType).default("LIKE"),
});

// Toggle reaction: same type again = remove, different type = replace
export async function POST(req: NextRequest, { params }: Params) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

  const { communityId, postId } = await params;

  const membership = await db.communityMembership.findUnique({
    where: { communityId_userId: { communityId, userId: session.user.id }, status: "APPROVED" },
  });
  if (!membership) return NextResponse.json({ error: "You must be a member to react." }, { status: 403 });

  const post = await db.communityPost.findUnique({ where: { id: postId, communityId, isDeleted: false } });
  if (!post) return NextResponse.json({ error: "Post not found" }, { status: 404 });

  const body = await req.json();
  const { type } = schema.parse(body);

  const existing = await db.postReaction.findUnique({
    where: { postId_userId: { postId, userId: session.user.id } },
  });

  if (existing) {
    if (existing.type === type) {
      // Same reaction → remove it
      await db.postReaction.delete({ where: { postId_userId: { postId, userId: session.user.id } } });
      return NextResponse.json({ reaction: null, action: "removed" });
    } else {
      // Different reaction → replace
      const reaction = await db.postReaction.update({
        where: { postId_userId: { postId, userId: session.user.id } },
        data: { type },
      });
      return NextResponse.json({ reaction, action: "updated" });
    }
  }

  const reaction = await db.postReaction.create({
    data: { postId, userId: session.user.id, type },
  });

  return NextResponse.json({ reaction, action: "added" }, { status: 201 });
}

export async function GET(req: NextRequest, { params }: Params) {
  const { postId } = await params;

  const counts = await db.postReaction.groupBy({
    by: ["type"],
    where: { postId },
    _count: { type: true },
  });

  return NextResponse.json({ counts });
}
