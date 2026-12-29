"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";
import { CheckCircle2, XCircle, Loader2 } from "lucide-react";

export function CollaborationActionButtons({ requestId }: { requestId: string }) {
  const [loading, setLoading] = useState<"accept" | "decline" | null>(null);
  const { toast } = useToast();
  const router = useRouter();

  async function respond(action: "accept" | "decline") {
    setLoading(action);
    try {
      const res = await fetch(`/api/matchmaker/collaboration/${requestId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to respond");
      toast({ title: action === "accept" ? "Collaboration accepted!" : "Request declined." });
      router.refresh();
    } catch (err) {
      toast({ title: "Error", description: err instanceof Error ? err.message : "Something went wrong", variant: "destructive" });
    } finally {
      setLoading(null);
    }
  }

  return (
    <div className="flex gap-2">
      <Button
        size="sm"
        variant="brand"
        disabled={!!loading}
        onClick={() => respond("accept")}
      >
        {loading === "accept" ? <Loader2 className="h-3 w-3 animate-spin mr-1" /> : <CheckCircle2 className="h-3 w-3 mr-1" />}
        Accept
      </Button>
      <Button
        size="sm"
        variant="outline"
        disabled={!!loading}
        onClick={() => respond("decline")}
      >
        {loading === "decline" ? <Loader2 className="h-3 w-3 animate-spin mr-1" /> : <XCircle className="h-3 w-3 mr-1" />}
        Decline
      </Button>
    </div>
  );
}
