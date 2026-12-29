"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";

export function CommissionConfigForm({ adminId, currentRate, currentMin }: {
  adminId: string;
  currentRate: number;
  currentMin: number;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [rate, setRate] = useState(String((currentRate * 100).toFixed(0)));
  const [minAmount, setMinAmount] = useState(String((currentMin / 100).toFixed(0)));
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const save = async () => {
    const rateNum = parseFloat(rate);
    const minNum = parseFloat(minAmount);
    if (isNaN(rateNum) || rateNum < 0 || rateNum > 50) {
      toast({ title: "Invalid rate", description: "Rate must be between 0 and 50%.", variant: "destructive" });
      return;
    }
    if (isNaN(minNum) || minNum < 0) {
      toast({ title: "Invalid minimum", variant: "destructive" });
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/admin/commission", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rate: rateNum / 100,
          minAmountInr: Math.round(minNum * 100),
          note: note.trim() || undefined,
        }),
      });
      if (!res.ok) {
        const e = await res.json();
        toast({ title: "Error", description: e.error, variant: "destructive" });
        return;
      }
      toast({ title: "Commission rate updated!" });
      router.refresh();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="rate">Commission Rate (%)</Label>
          <div className="relative">
            <Input id="rate" type="number" min="0" max="50" step="1" value={rate} onChange={(e) => setRate(e.target.value)} className="pr-6" />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">%</span>
          </div>
          <p className="text-xs text-muted-foreground">Platform keeps this % of each transaction</p>
        </div>
        <div className="space-y-2">
          <Label htmlFor="min">Minimum (₹)</Label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">₹</span>
            <Input id="min" type="number" min="0" value={minAmount} onChange={(e) => setMinAmount(e.target.value)} className="pl-7" />
          </div>
          <p className="text-xs text-muted-foreground">Minimum commission per transaction</p>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="note">Change note <span className="text-muted-foreground">(optional)</span></Label>
        <Textarea id="note" value={note} onChange={(e) => setNote(e.target.value)} rows={2} placeholder="Reason for this change…" />
      </div>

      <Button variant="brand" onClick={save} disabled={submitting}>
        {submitting ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Saving…</> : "Save New Rate"}
      </Button>
    </div>
  );
}
