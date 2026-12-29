"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

interface Props {
  profileId: string;
  currentStatus: string;
}

export function ProfileAdminActions({ profileId, currentStatus }: Props) {
  const [loading, setLoading] = useState<string | null>(null);
  const { toast } = useToast();
  const router = useRouter();

  async function update(action: string) {
    setLoading(action);
    try {
      const res = await fetch(`/api/admin/profiles/${profileId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed");
      toast({ title: "Profile updated", description: `Status: ${data.status}` });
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
    <div className="flex gap-1 flex-col">
      {currentStatus === "DRAFT" && (
        <Button size="sm" variant="brand" disabled={!!loading} onClick={() => update("activate")}>
          {loading === "activate" ? <Loader2 className="h-3 w-3 animate-spin" /> : "Activate"}
        </Button>
      )}
      {currentStatus === "ACTIVE" && (
        <Button size="sm" variant="outline" className="text-destructive border-destructive/50" disabled={!!loading} onClick={() => update("suspend")}>
          {loading === "suspend" ? <Loader2 className="h-3 w-3 animate-spin" /> : "Suspend"}
        </Button>
      )}
      {currentStatus === "SUSPENDED" && (
        <Button size="sm" variant="outline" disabled={!!loading} onClick={() => update("restore")}>
          {loading === "restore" ? <Loader2 className="h-3 w-3 animate-spin" /> : "Restore"}
        </Button>
      )}
    </div>
  );
}
