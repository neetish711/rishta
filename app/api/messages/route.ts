import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { z } from "zod";

const createSchema = z.object({
  introductionId: z.string(),
});

// GET /api/messages — list all conversations for the current user
export async function GET(_req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

  const userId = session.user.id;

  // Find all conversation IDs the user participates in
  const participantRows = await db.conversationParticipant.findMany({
    where: { userId, isActive: true },
    select: { conversationId: true, lastReadAt: true },
  });

  if (participantRows.length === 0) {
    return NextResponse.json({ conversations: [] });
  }

  const conversationIds = participantRows.map((p) => p.conversationId);
  const lastReadMap = new Map(participantRows.map((p) => [p.conversationId, p.lastReadAt]));

  const conversations = await db.conversation.findMany({
    where: { id: { in: conversationIds } },
    include: {
      participants: {
        include: {
          user: { select: { id: true, name: true } },
        },
      },
      messages: {
        where: { isDeleted: false },
        orderBy: { createdAt: "desc" },
        take: 1,
      },
    },
    orderBy: { lastMessageAt: { sort: "desc", nulls: "last" } },
  });

  const result = conversations.map((conv) => {
    const otherParticipants = conv.participants.filter((p) => p.userId !== userId);
    const lastReadAt = lastReadMap.get(conv.id) ?? null;

    // Count messages the user hasn't read yet
    // We approximate this by checking messages newer than lastReadAt
    // We'll compute it below using a separate count per conversation when needed.
    // For the list view, include the data we have.
    const lastMessage = conv.messages[0] ?? null;

    return {
      id: conv.id,
      type: conv.type,
      referenceId: conv.referenceId,
      createdAt: conv.createdAt,
      updatedAt: conv.updatedAt,
      lastMessageAt: conv.lastMessageAt,
      otherParticipants: otherParticipants.map((p) => ({
        userId: p.userId,
        name: p.user.name,
      })),
      lastMessage: lastMessage
        ? {
            id: lastMessage.id,
            content: lastMessage.content,
            senderId: lastMessage.senderId,
            createdAt: lastMessage.createdAt,
          }
        : null,
      lastReadAt,
    };
  });

  // Fetch unread counts in a single batch query
  const unreadCounts = await Promise.all(
    result.map(async (conv) => {
      const lastReadAt = conv.lastReadAt;
      const count = await db.message.count({
        where: {
          conversationId: conv.id,
          isDeleted: false,
          senderId: { not: userId },
          ...(lastReadAt ? { createdAt: { gt: lastReadAt } } : {}),
        },
      });
      return { conversationId: conv.id, count };
    })
  );

  const unreadMap = new Map(unreadCounts.map((u) => [u.conversationId, u.count]));

  const finalResult = result.map((conv) => ({
    ...conv,
    unreadCount: unreadMap.get(conv.id) ?? 0,
  }));

  return NextResponse.json({ conversations: finalResult });
}

// POST /api/messages — find or create a conversation for an introduction
export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

  const userId = session.user.id;
  const body = await req.json();
  const { introductionId } = createSchema.parse(body);

  // Load the introduction and validate both parties' profiles
  const intro = await db.introduction.findUnique({
    where: { id: introductionId },
    include: {
      seekerProfile: { select: { id: true, ownerId: true } },
      targetProfile: { select: { id: true, ownerId: true } },
    },
  });

  if (!intro) {
    return NextResponse.json({ error: "Introduction not found" }, { status: 404 });
  }

  // Verify the requesting user is one of the two parties
  const isSeekerOwner = intro.seekerProfile.ownerId === userId;
  const isTargetOwner = intro.targetProfile.ownerId === userId;

  if (!isSeekerOwner && !isTargetOwner) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  // Introduction must be in an approved state to allow messaging
  if (!["BOTH_APPROVED", "CONTACT_SHARED"].includes(intro.status)) {
    return NextResponse.json(
      { error: "Messaging is only available after both parties have approved the introduction" },
      { status: 403 }
    );
  }

  // Check if a conversation already exists for this introduction
  const existing = await db.conversation.findFirst({
    where: {
      type: "INTRODUCTION",
      referenceId: introductionId,
    },
    include: {
      participants: {
        include: { user: { select: { id: true, name: true } } },
      },
    },
  });

  if (existing) {
    return NextResponse.json({ conversation: existing });
  }

  // Create the conversation with both participants
  const seekerUserId = intro.seekerProfile.ownerId;
  const targetUserId = intro.targetProfile.ownerId;

  const conversation = await db.conversation.create({
    data: {
      type: "INTRODUCTION",
      referenceId: introductionId,
      participants: {
        create: [
          { userId: seekerUserId },
          { userId: targetUserId },
        ],
      },
    },
    include: {
      participants: {
        include: { user: { select: { id: true, name: true } } },
      },
    },
  });

  return NextResponse.json({ conversation }, { status: 201 });
}
