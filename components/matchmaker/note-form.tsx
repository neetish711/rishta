"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";

export function MatchmakerNoteForm({
  profileId,
  matchmakerId,
}: {
  profileId: string;
  matchmakerId: string;
}) {
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  async function save() {
    if (!content.trim()) return;
    setLoading(true);
    try {
      const res = await fetch("/api/matchmaker/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profileId, content }),
      });
      if (!res.ok) throw new Error("Failed to save note");
      toast({ title: "Note saved." });
      setContent("");
      // Refresh page to show new note
      window.location.reload();
    } catch {
      toast({ title: "Failed to save note", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-2">
      <Textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="Add a private note about this client…"
        rows={3}
      />
      <Button size="sm" variant="brand" onClick={save} disabled={loading || !content.trim()}>
        {loading ? "Saving…" : "Save Note"}
      </Button>
    </div>
  );
}
