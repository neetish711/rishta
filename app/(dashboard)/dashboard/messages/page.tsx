import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MessageSquare, Heart } from "lucide-react";
import { formatRelativeTime } from "@/lib/utils";

export const metadata = { title: "Messages — Rishta" };

export default async function MessagesPage() {
  const session = await auth();
  if (!session) redirect("/login");

  const userId = session.user.id;

  // Get all conversations the user participates in
  const participantRows = await db.conversationParticipant.findMany({
    where: { userId, isActive: true },
    select: { conversationId: true, lastReadAt: true },
  });

  const conversationIds = participantRows.map((p) => p.conversationId);
  const lastReadMap = new Map(participantRows.map((p) => [p.conversationId, p.lastReadAt]));

  const conversations =
    conversationIds.length > 0
      ? await db.conversation.findMany({
          where: { id: { in: conversationIds } },
          include: {
            participants: {
              include: { user: { select: { id: true, name: true } } },
            },
            messages: {
              where: { isDeleted: false },
              orderBy: { createdAt: "desc" },
              take: 1,
            },
          },
          orderBy: { lastMessageAt: { sort: "desc", nulls: "last" } },
        })
      : [];

  // Compute unread counts
  const withUnread = await Promise.all(
    conversations.map(async (conv) => {
      const lastReadAt = lastReadMap.get(conv.id) ?? null;
      const unreadCount = await db.message.count({
        where: {
          conversationId: conv.id,
          isDeleted: false,
          senderId: { not: userId },
          ...(lastReadAt ? { createdAt: { gt: lastReadAt } } : {}),
        },
      });
      const otherParticipants = conv.participants.filter((p) => p.userId !== userId);
      const lastMessage = conv.messages[0] ?? null;
      return { ...conv, unreadCount, otherParticipants, lastMessage };
    })
  );

  if (withUnread.length === 0) {
    return (
      <div className="max-w-2xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Messages</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Your conversations with connections.
          </p>
        </div>
        <div className="text-center py-16 text-muted-foreground">
          <MessageSquare className="h-12 w-12 mx-auto mb-3 opacity-30" />
          <p className="font-medium">No conversations yet</p>
          <p className="text-sm mt-1">
            Conversations open automatically when both parties approve an introduction.
          </p>
          <Link
            href="/dashboard/introductions"
            className="inline-flex items-center gap-1.5 mt-4 text-sm text-brand-600 hover:underline"
          >
            <Heart className="h-4 w-4" />
            View your introductions
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Messages</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Your conversations with connections.
        </p>
      </div>

      <div className="space-y-2">
        {withUnread.map((conv) => {
          const otherName =
            conv.otherParticipants.map((p) => p.user.name ?? "Unknown").join(", ") ||
            "Unknown";
          const preview = conv.lastMessage?.content ?? "No messages yet";
          const timestamp = conv.lastMessageAt ?? conv.createdAt;

          return (
            <Link key={conv.id} href={`/dashboard/messages/${conv.id}`}>
              <Card
                className={`hover:shadow-md transition-shadow cursor-pointer ${
                  conv.unreadCount > 0 ? "border-brand-200 bg-brand-50/40" : ""
                }`}
              >
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="flex-shrink-0 h-10 w-10 rounded-full bg-brand-100 flex items-center justify-center">
                      <span className="text-brand-700 font-semibold text-sm">
                        {(otherName[0] ?? "?").toUpperCase()}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`font-medium text-sm truncate ${
                            conv.unreadCount > 0 ? "text-foreground" : "text-foreground"
                          }`}
                        >
                          {otherName}
                        </span>
                        <span className="text-xs text-muted-foreground whitespace-nowrap flex-shrink-0">
                          {formatRelativeTime(timestamp)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2 mt-0.5">
                        <p
                          className={`text-xs truncate ${
                            conv.unreadCount > 0
                              ? "text-foreground font-medium"
                              : "text-muted-foreground"
                          }`}
                        >
                          {preview.length > 60 ? preview.slice(0, 60) + "…" : preview}
                        </p>
                        {conv.unreadCount > 0 && (
                          <Badge
                            variant="default"
                            className="bg-brand-600 text-white text-xs h-5 min-w-5 flex items-center justify-center rounded-full flex-shrink-0"
                          >
                            {conv.unreadCount}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
