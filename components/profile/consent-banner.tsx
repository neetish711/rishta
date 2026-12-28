"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Shield, AlertCircle, CheckCircle2, Loader2 } from "lucide-react";

interface Profile {
  id: string;
  status: string;
  consentGiven: boolean;
}

export function ProfileConsentBanner({ profile }: { profile: Profile }) {
  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  if (profile.consentGiven && profile.status === "ACTIVE") return null;

  const giveConsent = async () => {
    setLoading(true);
    const res = await fetch(`/api/profiles/${profile.id}/consent`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "PUBLISH" }),
    });
    setLoading(false);
    if (res.ok) {
      toast({ title: "Profile published!", description: "Your profile is now discoverable by members." });
      router.refresh();
    } else {
      toast({ title: "Error", description: "Could not publish profile. Please try again.", variant: "destructive" });
    }
  };

  if (profile.status === "DRAFT") {
    return (
      <Card className="border-amber-200 bg-amber-50">
        <CardContent className="flex items-start gap-3 p-4">
          <AlertCircle className="h-5 w-5 text-amber-600 mt-0.5 shrink-0" />
          <div className="flex-1">
            <p className="text-sm font-semibold text-amber-800">Profile is a draft</p>
            <p className="text-xs text-amber-700 mt-1">
              Complete your profile details, then give your explicit consent to publish it.
              Your profile will not appear in search results until you consent.
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!profile.consentGiven || profile.status === "PENDING_CONSENT") {
    return (
      <Card className="border-blue-200 bg-blue-50">
        <CardContent className="flex items-start justify-between gap-4 p-4">
          <div className="flex items-start gap-3">
            <Shield className="h-5 w-5 text-blue-600 mt-0.5 shrink-0" />
            <div>
              <p className="text-sm font-semibold text-blue-800">Your consent is required to publish</p>
              <p className="text-xs text-blue-700 mt-1">
                Your profile is ready. Click &quot;Publish Profile&quot; to give your explicit consent and make
                it discoverable by community members. You can unpublish at any time.
              </p>
            </div>
          </div>
          <Button
            size="sm"
            variant="brand"
            onClick={giveConsent}
            disabled={loading}
            className="shrink-0"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : (
              <><CheckCircle2 className="mr-1.5 h-4 w-4" /> Publish Profile</>
            )}
          </Button>
        </CardContent>
      </Card>
    );
  }

  return null;
}
