import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { ConversationView } from "@/components/messages/conversation-view";

export const metadata = { title: "Conversation — Rishta" };

type Props = { params: Promise<{ conversationId: string }> };

export default async function ConversationPage({ params }: Props) {
  const session = await auth();
  if (!session) redirect("/login");

  const { conversationId } = await params;
  const userId = session.user.id;

  // Verify user is a participant
  const participant = await db.conversationParticipant.findUnique({
    where: { conversationId_userId: { conversationId, userId } },
  });

  if (!participant) notFound();

  // Load conversation with participants
  const conversation = await db.conversation.findUnique({
    where: { id: conversationId },
    include: {
      participants: {
        include: { user: { select: { id: true, name: true } } },
      },
    },
  });

  if (!conversation) notFound();

  const otherParticipants = conversation.participants.filter((p) => p.userId !== userId);
  const otherName =
    otherParticipants.map((p) => p.user.name ?? "Unknown").join(", ") || "Conversation";

  // Load initial messages (server-side, most recent 50 descending then reversed)
  const rawMessages = await db.message.findMany({
    where: { conversationId, isDeleted: false },
    orderBy: { createdAt: "desc" },
    take: 50,
    include: { sender: { select: { id: true, name: true } } },
  });

  const initialMessages = rawMessages.reverse().map((m) => ({
    id: m.id,
    conversationId: m.conversationId,
    senderId: m.senderId,
    senderName: m.sender.name ?? "Unknown",
    content: m.content,
    createdAt: m.createdAt.toISOString(),
  }));

  // Mark messages as read on load
  await db.conversationParticipant.update({
    where: { conversationId_userId: { conversationId, userId } },
    data: { lastReadAt: new Date() },
  });

  return (
    <div className="flex flex-col h-full max-h-[calc(100vh-5rem)]">
      {/* Header */}
      <div className="flex items-center gap-3 pb-4 border-b flex-shrink-0">
        <Link
          href="/dashboard/messages"
          className="text-muted-foreground hover:text-foreground transition-colors"
        >
          <ChevronLeft className="h-5 w-5" />
        </Link>
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-full bg-brand-100 flex items-center justify-center">
            <span className="text-brand-700 font-semibold text-xs">
              {(otherName[0] ?? "?").toUpperCase()}
            </span>
          </div>
          <div>
            <p className="font-semibold text-sm">{otherName}</p>
          </div>
        </div>
      </div>

      {/* Chat area */}
      <ConversationView
        conversationId={conversationId}
        currentUserId={userId}
        initialMessages={initialMessages}
      />
    </div>
  );
}
