import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { createNotification } from "@/lib/notifications";
import { z } from "zod";

const sendSchema = z.object({
  content: z.string().min(1).max(2000),
});

type RouteContext = { params: Promise<{ conversationId: string }> };

// GET /api/messages/[conversationId] — fetch messages (paginated, marks as read)
export async function GET(req: NextRequest, { params }: RouteContext) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

  const { conversationId } = await params;
  const userId = session.user.id;

  // Check participation
  const participant = await db.conversationParticipant.findUnique({
    where: { conversationId_userId: { conversationId, userId } },
  });

  if (!participant) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  // Pagination via cursor
  const url = new URL(req.url);
  const cursor = url.searchParams.get("cursor");

  const messages = await db.message.findMany({
    where: { conversationId, isDeleted: false },
    orderBy: { createdAt: "desc" },
    take: 50,
    ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
    include: {
      sender: { select: { id: true, name: true } },
    },
  });

  // Mark all messages from others as "read" by updating lastReadAt
  await db.conversationParticipant.update({
    where: { conversationId_userId: { conversationId, userId } },
    data: { lastReadAt: new Date() },
  });

  // Return messages in ascending order (oldest first for display)
  return NextResponse.json({
    messages: messages.reverse(),
    nextCursor: messages.length === 50 ? messages[0].id : null,
  });
}

// POST /api/messages/[conversationId] — send a message
export async function POST(req: NextRequest, { params }: RouteContext) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

  const { conversationId } = await params;
  const userId = session.user.id;

  // Check participation
  const participant = await db.conversationParticipant.findUnique({
    where: { conversationId_userId: { conversationId, userId } },
  });

  if (!participant) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  // Validate the conversation exists
  const conversation = await db.conversation.findUnique({
    where: { id: conversationId },
    include: {
      participants: { select: { userId: true } },
    },
  });

  if (!conversation) {
    return NextResponse.json({ error: "Conversation not found" }, { status: 404 });
  }

  const body = await req.json();
  const { content } = sendSchema.parse(body);

  // Create the message
  const message = await db.message.create({
    data: {
      conversationId,
      senderId: userId,
      content,
      contentType: "TEXT",
    },
    include: {
      sender: { select: { id: true, name: true } },
    },
  });

  // Update conversation's lastMessageAt
  await db.conversation.update({
    where: { id: conversationId },
    data: { lastMessageAt: new Date() },
  });

  // Notify other participants
  const otherUserIds = conversation.participants
    .map((p) => p.userId)
    .filter((id) => id !== userId);

  for (const recipientId of otherUserIds) {
    await createNotification({
      userId: recipientId,
      type: "MESSAGE_RECEIVED",
      title: "New message",
      body: content.length > 80 ? content.slice(0, 80) + "…" : content,
      data: { conversationId },
    });
  }

  return NextResponse.json({ message }, { status: 201 });
}
