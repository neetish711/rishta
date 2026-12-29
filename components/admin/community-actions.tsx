"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

interface Props {
  communityId: string;
  isActive: boolean;
  isVerified: boolean;
}

export function CommunityAdminActions({ communityId, isActive, isVerified }: Props) {
  const [loading, setLoading] = useState<string | null>(null);
  const { toast } = useToast();
  const router = useRouter();

  async function update(action: string) {
    setLoading(action);
    try {
      const res = await fetch(`/api/admin/communities/${communityId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed");
      toast({ title: "Community updated" });
      router.refresh();
    } catch (err) {
      toast({
        title: "Error",
        description: err instanceof Error ? err.message : "Something went wrong",
        variant: "destructive",
      });
    } finally {
      setLoading(null);
    }
  }

  return (
    <div className="flex gap-2 flex-wrap">
      {!isVerified && (
        <Button size="sm" variant="brand" disabled={!!loading} onClick={() => update("verify")}>
          {loading === "verify" ? <Loader2 className="h-3 w-3 animate-spin mr-1" /> : null}
          Verify
        </Button>
      )}
      {isActive ? (
        <Button size="sm" variant="outline" className="text-destructive border-destructive/50" disabled={!!loading} onClick={() => update("deactivate")}>
          {loading === "deactivate" ? <Loader2 className="h-3 w-3 animate-spin mr-1" /> : null}
          Deactivate
        </Button>
      ) : (
        <Button size="sm" variant="outline" disabled={!!loading} onClick={() => update("activate")}>
          {loading === "activate" ? <Loader2 className="h-3 w-3 animate-spin mr-1" /> : null}
          Activate
        </Button>
      )}
    </div>
  );
}
