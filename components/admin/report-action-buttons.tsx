"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";
import { CheckCircle2, XCircle, Eye, Loader2 } from "lucide-react";

interface Props {
  reportId: string;
  currentStatus: string;
}

export function ReportActionButtons({ reportId, currentStatus }: Props) {
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState<string | null>(null);
  const { toast } = useToast();
  const router = useRouter();

  async function updateReport(action: "review" | "resolve" | "dismiss") {
    setLoading(action);
    try {
      const res = await fetch(`/api/admin/reports/${reportId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, adminNotes: notes }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to update report");
      toast({ title: "Report updated", description: `Status set to ${data.report.status.replace(/_/g, " ")}` });
      router.push("/dashboard/admin/reports");
    } catch (err) {
      toast({ title: "Error", description: err instanceof Error ? err.message : "Something went wrong", variant: "destructive" });
    } finally {
      setLoading(null);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm">Admin Actions</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="notes">Admin Notes</Label>
          <Textarea
            id="notes"
            placeholder="Optional notes about this report and your decision…"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {currentStatus === "OPEN" && (
            <Button
              variant="outline"
              size="sm"
              disabled={!!loading}
              onClick={() => updateReport("review")}
            >
              {loading === "review" ? <Loader2 className="h-3 w-3 animate-spin mr-1" /> : <Eye className="h-3 w-3 mr-1" />}
              Mark Under Review
            </Button>
          )}
          <Button
            variant="brand"
            size="sm"
            disabled={!!loading}
            onClick={() => updateReport("resolve")}
          >
            {loading === "resolve" ? <Loader2 className="h-3 w-3 animate-spin mr-1" /> : <CheckCircle2 className="h-3 w-3 mr-1" />}
            Resolve
          </Button>
          <Button
            variant="destructive"
            size="sm"
            disabled={!!loading}
            onClick={() => updateReport("dismiss")}
          >
            {loading === "dismiss" ? <Loader2 className="h-3 w-3 animate-spin mr-1" /> : <XCircle className="h-3 w-3 mr-1" />}
            Dismiss
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
