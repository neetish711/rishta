"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";
import { Trash2, Loader2 } from "lucide-react";

export function RemoveShortlistButton({ profileId }: { profileId: string }) {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const router = useRouter();

  async function remove() {
    setLoading(true);
    try {
      const res = await fetch(`/api/shortlist/${profileId}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed");
      toast({ title: "Removed from shortlist" });
      router.refresh();
    } catch {
      toast({ title: "Failed to remove", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }

  return (
    <Button size="sm" variant="outline" onClick={remove} disabled={loading} className="text-destructive border-destructive/50 hover:bg-destructive/10">
      {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
    </Button>
  );
}
