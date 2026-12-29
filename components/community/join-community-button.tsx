"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";
import { UserPlus, UserCheck, Loader2, Clock } from "lucide-react";

interface Props {
  communityId: string;
  currentStatus: string | null;
  membershipType: string;
}

export function JoinCommunityButton({ communityId, currentStatus, membershipType }: Props) {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const router = useRouter();

  async function handleJoin() {
    setLoading(true);
    try {
      const res = await fetch(`/api/community/${communityId}/join`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to join");
      toast({
        title: data.status === "APPROVED" ? "Joined community!" : "Membership requested",
        description: data.status === "APPROVED"
          ? "You are now a member."
          : "Your request is pending approval.",
      });
      router.refresh();
    } catch (err) {
      toast({ title: "Failed", description: err instanceof Error ? err.message : "Try again.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }

  if (currentStatus === "APPROVED") {
    return (
      <Button variant="outline" size="sm" disabled>
        <UserCheck className="h-4 w-4 mr-1" /> Member
      </Button>
    );
  }

  if (currentStatus === "PENDING") {
    return (
      <Button variant="outline" size="sm" disabled>
        <Clock className="h-4 w-4 mr-1" /> Pending
      </Button>
    );
  }

  return (
    <Button variant="brand" size="sm" disabled={loading} onClick={handleJoin}>
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin mr-1" />
      ) : (
        <UserPlus className="h-4 w-4 mr-1" />
      )}
      {membershipType === "OPEN" ? "Join" : "Request to Join"}
    </Button>
  );
}
