"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

export function AdminSettingsForm() {
  const { toast } = useToast();
  const [expiryDays, setExpiryDays] = useState("30");
  const [saving, setSaving] = useState(false);

  async function save() {
    setSaving(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ introductionExpiryDays: parseInt(expiryDays, 10) }),
      });
      if (!res.ok) throw new Error("Failed to save");
      toast({ title: "Settings saved" });
    } catch (err) {
      toast({
        title: "Error",
        description: err instanceof Error ? err.message : "Something went wrong",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4 text-sm">
      <div className="space-y-1.5">
        <Label htmlFor="expiryDays">Introduction Expiry (days)</Label>
        <div className="flex gap-2 items-center">
          <Input
            id="expiryDays"
            type="number"
            min={7}
            max={90}
            value={expiryDays}
            onChange={(e) => setExpiryDays(e.target.value)}
            className="w-24"
          />
          <span className="text-muted-foreground">days after creation</span>
        </div>
        <p className="text-xs text-muted-foreground">
          Introductions not completed within this period will automatically expire.
        </p>
      </div>
      <Button variant="brand" size="sm" onClick={save} disabled={saving}>
        {saving ? "Saving…" : "Save Settings"}
      </Button>
    </div>
  );
}
