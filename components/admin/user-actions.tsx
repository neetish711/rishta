"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

export function AdminUserActions({
  userId,
  currentStatus,
}: {
  userId: string;
  currentStatus: string;
}) {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  async function doAction(action: string) {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/users/${userId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      if (!res.ok) throw new Error("Failed to update user");
      toast({ title: action === "suspend" ? "User suspended." : "User reinstated." });
      window.location.reload();
    } catch {
      toast({ title: "Action failed", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }

  if (currentStatus === "ACTIVE") {
    return (
      <Button
        size="sm"
        variant="outline"
        className="text-destructive border-destructive/50 hover:bg-destructive/10"
        onClick={() => doAction("suspend")}
        disabled={loading}
      >
        Suspend
      </Button>
    );
  }
  if (currentStatus === "SUSPENDED") {
    return (
      <Button size="sm" variant="outline" onClick={() => doAction("reinstate")} disabled={loading}>
        Reinstate
      </Button>
    );
  }
  return null;
}
