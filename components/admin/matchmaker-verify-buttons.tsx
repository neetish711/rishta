"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";
import { CheckCircle2, XCircle, Loader2 } from "lucide-react";

interface Props {
  matchmakerId: string;
  currentStatus: string;
}

export function MatchmakerVerifyButtons({ matchmakerId, currentStatus }: Props) {
  const [loading, setLoading] = useState<string | null>(null);
  const { toast } = useToast();
  const router = useRouter();

  async function update(action: "approve" | "reject" | "suspend" | "reactivate") {
    setLoading(action);
    try {
      const res = await fetch(`/api/admin/matchmakers/${matchmakerId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to update");
      toast({ title: "Updated", description: `Matchmaker is now ${data.status.replace(/_/g, " ")}` });
      router.refresh();
    } catch (err) {
      toast({ title: "Error", description: err instanceof Error ? err.message : "Something went wrong", variant: "destructive" });
    } finally {
      setLoading(null);
    }
  }

  return (
    <div className="flex gap-2 flex-wrap">
      {currentStatus === "PENDING_REVIEW" && (
        <>
          <Button size="sm" variant="brand" disabled={!!loading} onClick={() => update("approve")}>
            {loading === "approve" ? <Loader2 className="h-3 w-3 animate-spin mr-1" /> : <CheckCircle2 className="h-3 w-3 mr-1" />}
            Approve & Verify
          </Button>
          <Button size="sm" variant="destructive" disabled={!!loading} onClick={() => update("reject")}>
            {loading === "reject" ? <Loader2 className="h-3 w-3 animate-spin mr-1" /> : <XCircle className="h-3 w-3 mr-1" />}
            Reject
          </Button>
        </>
      )}
      {currentStatus === "ACTIVE" && (
        <Button size="sm" variant="outline" disabled={!!loading} onClick={() => update("suspend")} className="text-destructive border-destructive/50">
          {loading === "suspend" ? <Loader2 className="h-3 w-3 animate-spin mr-1" /> : <XCircle className="h-3 w-3 mr-1" />}
          Suspend
        </Button>
      )}
    </div>
  );
}
