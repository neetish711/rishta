"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Heart, MessageCircle, ThumbsUp, Lightbulb, HandHeart, Trash2, Pin, ChevronDown, Loader2, Send } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

type Author = { id: string; name: string | null; image: string | null };
type Reaction = { type: string };
type Post = {
  id: string;
  content: string;
  type: string;
  visibility: string;
  isPinned: boolean;
  createdAt: string;
  author: Author;
  imageUrls: string | null;
  _count: { comments: number; reactions: number };
  reactions: Reaction[];
};

type Comment = {
  id: string;
  content: string;
  createdAt: string;
  author: Author;
  replies: Comment[];
};

const REACTION_ICONS: Record<string, React.ReactNode> = {
  LIKE: <ThumbsUp className="h-3.5 w-3.5" />,
  LOVE: <Heart className="h-3.5 w-3.5" />,
  SUPPORT: <HandHeart className="h-3.5 w-3.5" />,
  INSIGHTFUL: <Lightbulb className="h-3.5 w-3.5" />,
};

const TYPE_BADGE: Record<string, { label: string; variant: "default" | "outline" | "brand" | "secondary" }> = {
  ANNOUNCEMENT: { label: "Announcement", variant: "brand" },
  MATRIMONIAL_REQUIREMENT: { label: "Looking for Match", variant: "secondary" },
  MATCHMAKING_REQUEST: { label: "Matchmaker Needed", variant: "secondary" },
  DISCUSSION: { label: "Discussion", variant: "outline" },
};

function initials(name: string | null) {
  if (!name) return "?";
  return name.split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase();
}

function PostCard({ post, communityId, currentUserId, isAdmin, onDeleted }: {
  post: Post;
  communityId: string;
  currentUserId: string;
  isAdmin: boolean;
  onDeleted: (id: string) => void;
}) {
  const { toast } = useToast();
  const [showComments, setShowComments] = useState(false);
  const [comments, setComments] = useState<Comment[]>([]);
  const [loadingComments, setLoadingComments] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [submittingComment, setSubmittingComment] = useState(false);
  const [localReaction, setLocalReaction] = useState<string | null>(post.reactions[0]?.type ?? null);
  const [reactionCount, setReactionCount] = useState(post._count.reactions);

  const fetchComments = useCallback(async () => {
    if (comments.length > 0) return;
    setLoadingComments(true);
    try {
      const res = await fetch(`/api/communities/${communityId}/posts/${post.id}/comments`);
      const data = await res.json();
      setComments(data.comments ?? []);
    } finally {
      setLoadingComments(false);
    }
  }, [communityId, post.id, comments.length]);

  const toggleComments = () => {
    if (!showComments) fetchComments();
    setShowComments(!showComments);
  };

  const react = async (type: string) => {
    const res = await fetch(`/api/communities/${communityId}/posts/${post.id}/reactions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type }),
    });
    const data = await res.json();
    if (data.action === "removed") {
      setLocalReaction(null);
      setReactionCount((c) => Math.max(0, c - 1));
    } else if (data.action === "added") {
      setLocalReaction(type);
      setReactionCount((c) => c + 1);
    } else if (data.action === "updated") {
      setLocalReaction(type);
    }
  };

  const submitComment = async () => {
    if (!commentText.trim()) return;
    setSubmittingComment(true);
    try {
      const res = await fetch(`/api/communities/${communityId}/posts/${post.id}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: commentText.trim() }),
      });
      if (!res.ok) {
        const e = await res.json();
        toast({ title: "Error", description: e.error, variant: "destructive" });
        return;
      }
      const { comment } = await res.json();
      setComments((prev) => [...prev, comment]);
      setCommentText("");
    } finally {
      setSubmittingComment(false);
    }
  };

  const deletePost = async () => {
    if (!confirm("Delete this post?")) return;
    await fetch(`/api/communities/${communityId}/posts/${post.id}`, { method: "DELETE" });
    onDeleted(post.id);
  };

  const typeBadge = TYPE_BADGE[post.type];

  return (
    <Card className={post.isPinned ? "border-primary/40" : ""}>
      <CardHeader className="p-4 pb-2">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Avatar className="h-8 w-8 shrink-0">
              <AvatarImage src={post.author.image ?? undefined} />
              <AvatarFallback className="text-xs">{initials(post.author.name)}</AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="text-sm font-medium truncate">{post.author.name ?? "Member"}</p>
              <p className="text-xs text-muted-foreground">
                {formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            {post.isPinned && <Pin className="h-3.5 w-3.5 text-primary" />}
            {typeBadge && <Badge variant={typeBadge.variant} className="text-xs">{typeBadge.label}</Badge>}
            {(post.author.id === currentUserId || isAdmin) && (
              <Button variant="ghost" size="icon" className="h-7 w-7" onClick={deletePost}>
                <Trash2 className="h-3.5 w-3.5 text-muted-foreground" />
              </Button>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent className="px-4 pb-4 space-y-3">
        <p className="text-sm whitespace-pre-line">{post.content}</p>

        <div className="flex items-center gap-2 pt-1 border-t">
          <div className="flex gap-1">
            {Object.entries(REACTION_ICONS).map(([type, icon]) => (
              <button
                key={type}
                onClick={() => react(type)}
                className={`inline-flex items-center gap-0.5 px-2 py-1 rounded-full text-xs transition-colors ${
                  localReaction === type
                    ? "bg-primary/10 text-primary"
                    : "hover:bg-muted text-muted-foreground"
                }`}
              >
                {icon}
              </button>
            ))}
          </div>
          {reactionCount > 0 && (
            <span className="text-xs text-muted-foreground">{reactionCount}</span>
          )}
          <button
            onClick={toggleComments}
            className="ml-auto inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            {post._count.comments > 0 ? post._count.comments : ""} Comment{post._count.comments !== 1 ? "s" : ""}
            <ChevronDown className={`h-3 w-3 transition-transform ${showComments ? "rotate-180" : ""}`} />
          </button>
        </div>

        {showComments && (
          <div className="space-y-3 pt-2 border-t">
            {loadingComments ? (
              <div className="flex justify-center py-2">
                <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
              </div>
            ) : (
              <>
                {comments.map((c) => (
                  <div key={c.id} className="flex gap-2">
                    <Avatar className="h-6 w-6 shrink-0 mt-0.5">
                      <AvatarImage src={c.author.image ?? undefined} />
                      <AvatarFallback className="text-[10px]">{initials(c.author.name)}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0 bg-muted rounded-lg px-3 py-2">
                      <p className="text-xs font-medium">{c.author.name ?? "Member"}</p>
                      <p className="text-xs mt-0.5">{c.content}</p>
                    </div>
                  </div>
                ))}
              </>
            )}

            <div className="flex gap-2">
              <Textarea
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Write a comment…"
                className="min-h-0 h-9 resize-none text-sm py-2"
                onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); submitComment(); } }}
              />
              <Button size="sm" variant="ghost" disabled={!commentText.trim() || submittingComment} onClick={submitComment}>
                {submittingComment ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export function PostFeed({ communityId, initialPosts, currentUserId, isAdmin, isMember }: {
  communityId: string;
  initialPosts: Post[];
  currentUserId: string;
  isAdmin: boolean;
  isMember: boolean;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [posts, setPosts] = useState<Post[]>(initialPosts);
  const [cursor, setCursor] = useState<string | null>(
    initialPosts.length >= 20 ? initialPosts[initialPosts.length - 1].id : null
  );
  const [loadingMore, setLoadingMore] = useState(false);
  const [newContent, setNewContent] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loadMore = async () => {
    if (!cursor) return;
    setLoadingMore(true);
    try {
      const res = await fetch(`/api/communities/${communityId}/posts?cursor=${cursor}`);
      const data = await res.json();
      setPosts((p) => [...p, ...(data.posts ?? [])]);
      setCursor(data.nextCursor);
    } finally {
      setLoadingMore(false);
    }
  };

  const submitPost = async () => {
    if (!newContent.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch(`/api/communities/${communityId}/posts`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: newContent.trim() }),
      });
      if (!res.ok) {
        const e = await res.json();
        toast({ title: "Error", description: e.error, variant: "destructive" });
        return;
      }
      const { post } = await res.json();
      setPosts((p) => [post, ...p]);
      setNewContent("");
    } finally {
      setSubmitting(false);
    }
  };

  const removePost = (id: string) => {
    setPosts((p) => p.filter((post) => post.id !== id));
  };

  return (
    <div className="space-y-4">
      {isMember && (
        <Card>
          <CardContent className="p-4 space-y-2">
            <Textarea
              value={newContent}
              onChange={(e) => setNewContent(e.target.value)}
              placeholder="Share something with the community…"
              className="resize-none text-sm"
              rows={3}
            />
            <div className="flex justify-end">
              <Button size="sm" variant="brand" disabled={!newContent.trim() || submitting} onClick={submitPost}>
                {submitting ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Posting…</> : "Post"}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {posts.length === 0 && (
        <Card>
          <CardContent className="p-8 text-center text-sm text-muted-foreground">
            {isMember ? "Be the first to post in this community!" : "No posts yet."}
          </CardContent>
        </Card>
      )}

      {posts.map((post) => (
        <PostCard
          key={post.id}
          post={post}
          communityId={communityId}
          currentUserId={currentUserId}
          isAdmin={isAdmin}
          onDeleted={removePost}
        />
      ))}

      {cursor && (
        <div className="flex justify-center">
          <Button variant="outline" size="sm" onClick={loadMore} disabled={loadingMore}>
            {loadingMore ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Loading…</> : "Load more"}
          </Button>
        </div>
      )}
    </div>
  );
}
