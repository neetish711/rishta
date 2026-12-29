"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { CheckCircle2, XCircle, ExternalLink, Loader2 } from "lucide-react";

type Doc = {
  id: string;
  type: string;
  documentUrl: string;
  status: string;
  submittedAt: string;
  matchmaker: { displayName: string; businessName: string | null };
};

export function KYCReviewPanel({ documents: initial, reviewerId }: { documents: Doc[]; reviewerId: string }) {
  const { toast } = useToast();
  const [docs, setDocs] = useState<Doc[]>(initial);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState<Record<string, boolean>>({});

  const review = async (docId: string, action: "APPROVE" | "REJECT") => {
    setLoading((p) => ({ ...p, [docId]: true }));
    try {
      const res = await fetch(`/api/admin/kyc/${docId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, note: notes[docId] }),
      });
      if (!res.ok) {
        const e = await res.json();
        toast({ title: "Error", description: e.error, variant: "destructive" });
        return;
      }
      toast({ title: action === "APPROVE" ? "Document approved" : "Document rejected" });
      setDocs((p) => p.filter((d) => d.id !== docId));
    } finally {
      setLoading((p) => ({ ...p, [docId]: false }));
    }
  };

  if (docs.length === 0) return (
    <div className="text-center py-8 text-muted-foreground">All documents reviewed.</div>
  );

  return (
    <div className="space-y-4">
      {docs.map((doc) => (
        <Card key={doc.id}>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <CardTitle className="text-sm">{doc.matchmaker.displayName}</CardTitle>
              <Badge variant="outline">{doc.type.replace(/_/g, " ")}</Badge>
            </div>
            <p className="text-xs text-muted-foreground">
              {doc.matchmaker.businessName && `${doc.matchmaker.businessName} · `}
              Submitted {new Date(doc.submittedAt).toLocaleDateString()}
            </p>
          </CardHeader>
          <CardContent className="space-y-3">
            <a
              href={doc.documentUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs text-primary hover:underline"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              View Document
            </a>

            <Textarea
              placeholder="Review note (optional)…"
              value={notes[doc.id] ?? ""}
              onChange={(e) => setNotes((p) => ({ ...p, [doc.id]: e.target.value }))}
              rows={2}
              className="text-sm"
            />

            <div className="flex gap-2">
              <Button
                variant="brand"
                size="sm"
                disabled={loading[doc.id]}
                onClick={() => review(doc.id, "APPROVE")}
                className="flex-1"
              >
                {loading[doc.id] ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <><CheckCircle2 className="h-3.5 w-3.5 mr-1" />Approve</>}
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={loading[doc.id]}
                onClick={() => review(doc.id, "REJECT")}
                className="flex-1 text-destructive"
              >
                <XCircle className="h-3.5 w-3.5 mr-1" />Reject
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
