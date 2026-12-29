"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Loader2, CheckCircle2 } from "lucide-react";
import { useRouter } from "next/navigation";

type Payout = {
  id: string;
  amountInr: number;
  status: string;
  reference: string | null;
  createdAt: string;
  processedAt: string | null;
  matchmaker: { displayName: string; businessName?: string | null };
};

function PayoutCard({ payout, onProcessed }: { payout: Payout; onProcessed: (id: string) => void }) {
  const { toast } = useToast();
  const [reference, setReference] = useState("");
  const [loading, setLoading] = useState(false);

  const process = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/payouts/${payout.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reference: reference.trim() || undefined }),
      });
      if (!res.ok) {
        const e = await res.json();
        toast({ title: "Error", description: e.error, variant: "destructive" });
        return;
      }
      toast({ title: "Payout marked as processed" });
      onProcessed(payout.id);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardContent className="p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="font-medium text-sm">{payout.matchmaker.displayName}</p>
            {payout.matchmaker.businessName && (
              <p className="text-xs text-muted-foreground">{payout.matchmaker.businessName}</p>
            )}
          </div>
          <p className="font-bold text-lg">₹{(payout.amountInr / 100).toLocaleString("en-IN")}</p>
        </div>
        <div className="flex gap-2 items-end">
          <div className="flex-1 space-y-1">
            <Label className="text-xs">Transaction Reference (optional)</Label>
            <Input value={reference} onChange={(e) => setReference(e.target.value)} placeholder="UTR / NEFT ref…" className="h-8 text-sm" />
          </div>
          <Button variant="brand" size="sm" disabled={loading} onClick={process}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <><CheckCircle2 className="h-3.5 w-3.5 mr-1" />Mark Paid</>}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export function PayoutsPanel({ pending: initialPending, recent, adminId }: {
  pending: Payout[];
  recent: Payout[];
  adminId: string;
}) {
  const [pending, setPending] = useState<Payout[]>(initialPending);

  const STATUS_BADGE: Record<string, { label: string; variant: "default" | "outline" | "success" | "destructive" | "secondary" }> = {
    PENDING: { label: "Pending", variant: "outline" },
    PROCESSED: { label: "Processed", variant: "success" },
    FAILED: { label: "Failed", variant: "destructive" },
  };

  return (
    <div className="space-y-6">
      {pending.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center text-muted-foreground">
            <p>No pending payouts.</p>
          </CardContent>
        </Card>
      ) : (
        <div>
          <h2 className="text-base font-semibold mb-3">Pending Payouts</h2>
          <div className="space-y-3">
            {pending.map((p) => (
              <PayoutCard key={p.id} payout={p} onProcessed={(id) => setPending((prev) => prev.filter((x) => x.id !== id))} />
            ))}
          </div>
        </div>
      )}

      {recent.length > 0 && (
        <div>
          <h2 className="text-base font-semibold mb-3">Recent Payouts</h2>
          <div className="space-y-2">
            {recent.map((p) => {
              const badge = STATUS_BADGE[p.status] ?? { label: p.status, variant: "outline" as const };
              return (
                <div key={p.id} className="flex items-center justify-between gap-2 text-sm border rounded-md px-3 py-2">
                  <div>
                    <p>{p.matchmaker.displayName}</p>
                    {p.reference && <p className="text-xs text-muted-foreground">Ref: {p.reference}</p>}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-medium">₹{(p.amountInr / 100).toLocaleString("en-IN")}</span>
                    <Badge variant={badge.variant} className="text-xs">{badge.label}</Badge>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
