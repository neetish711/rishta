"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { ChevronLeft, Loader2, Star } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

const STATUS_BADGES: Record<string, { label: string; variant: "default" | "outline" | "success" | "destructive" | "secondary" }> = {
  PENDING: { label: "Pending", variant: "outline" },
  ACCEPTED: { label: "Accepted", variant: "success" },
  REJECTED: { label: "Rejected", variant: "destructive" },
  PAYMENT_PENDING: { label: "Awaiting Payment", variant: "secondary" },
  IN_PROGRESS: { label: "In Progress", variant: "default" },
  COMPLETED: { label: "Completed", variant: "success" },
  CANCELLED: { label: "Cancelled", variant: "destructive" },
  DISPUTED: { label: "Disputed", variant: "destructive" },
  REFUNDED: { label: "Refunded", variant: "outline" },
};

type RequestDetail = {
  id: string;
  status: string;
  message: string | null;
  responseNote: string | null;
  priceInr: number | null;
  createdAt: string;
  acceptedAt: string | null;
  startedAt: string | null;
  completedAt: string | null;
  cancellationReason: string | null;
  disputeReason: string | null;
  service: { title: string; priceInr: number; description: string | null } | null;
  matchmaker: { displayName: string; photoUrl: string | null; isVerified: boolean; userId: string };
  customer: { id: string; name: string | null; image: string | null };
  review: { rating: number; review: string | null } | null;
};

export default function RequestDetailPage() {
  const params = useParams<{ requestId: string }>();
  const router = useRouter();
  const { toast } = useToast();
  const [data, setData] = useState<{ request: RequestDetail; isCustomer: boolean; isMatchmaker: boolean } | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionNote, setActionNote] = useState("");
  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetch(`/api/matchmaking-requests/${params.requestId}`)
      .then((r) => r.json())
      .then((d) => setData(d))
      .finally(() => setLoading(false));
  }, [params.requestId]);

  const doAction = async (action: string, extra: Record<string, unknown> = {}) => {
    setSubmitting(true);
    try {
      const res = await fetch(`/api/matchmaking-requests/${params.requestId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, ...extra }),
      });
      const result = await res.json();
      if (!res.ok) {
        toast({ title: "Error", description: result.error, variant: "destructive" });
        return;
      }
      toast({ title: "Done!", description: `Request ${action}ed successfully.` });
      setData((d) => d ? { ...d, request: { ...d.request, status: result.request.status } } : d);
    } finally {
      setSubmitting(false);
    }
  };

  const submitReview = async () => {
    setSubmitting(true);
    try {
      const res = await fetch(`/api/matchmaking-requests/${params.requestId}/review`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rating, review: reviewText.trim() || undefined }),
      });
      const result = await res.json();
      if (!res.ok) {
        toast({ title: "Error", description: result.error, variant: "destructive" });
        return;
      }
      toast({ title: "Review submitted!" });
      setData((d) => d ? { ...d, request: { ...d.request, review: result.review } } : d);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return (
    <div className="flex justify-center py-16"><Loader2 className="h-5 w-5 animate-spin text-muted-foreground" /></div>
  );
  if (!data) return null;

  const { request, isCustomer, isMatchmaker } = data;
  const badge = STATUS_BADGES[request.status] ?? { label: request.status, variant: "outline" as const };

  return (
    <div className="max-w-xl space-y-6">
      <div>
        <Button variant="ghost" size="sm" asChild>
          <Link href="/dashboard/matchmaking-requests"><ChevronLeft className="h-4 w-4 mr-1" />Requests</Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between flex-wrap gap-2">
            <CardTitle className="text-base">
              {isCustomer ? request.matchmaker.displayName : (request.customer.name ?? "Customer")}
            </CardTitle>
            <Badge variant={badge.variant}>{badge.label}</Badge>
          </div>
          <p className="text-xs text-muted-foreground">
            Created {formatDistanceToNow(new Date(request.createdAt), { addSuffix: true })}
          </p>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          {request.service && (
            <div>
              <span className="text-muted-foreground">Service: </span>
              <span>{request.service.title}</span>
              {request.priceInr && <span className="ml-2 text-muted-foreground">· ₹{(request.priceInr / 100).toLocaleString("en-IN")}</span>}
            </div>
          )}
          {request.message && (
            <div>
              <p className="text-muted-foreground text-xs mb-1">Your message:</p>
              <p className="bg-muted rounded-md px-3 py-2 text-sm">{request.message}</p>
            </div>
          )}
          {request.responseNote && (
            <div>
              <p className="text-muted-foreground text-xs mb-1">Matchmaker response:</p>
              <p className="bg-muted rounded-md px-3 py-2 text-sm">{request.responseNote}</p>
            </div>
          )}
          {request.cancellationReason && (
            <p className="text-destructive text-xs">Cancellation reason: {request.cancellationReason}</p>
          )}
        </CardContent>
      </Card>

      {/* Matchmaker actions */}
      {isMatchmaker && request.status === "PENDING" && (
        <Card>
          <CardHeader><CardTitle className="text-sm">Respond to Request</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <div className="space-y-1">
              <Label htmlFor="note">Response note <span className="text-muted-foreground">(optional)</span></Label>
              <Textarea id="note" value={actionNote} onChange={(e) => setActionNote(e.target.value)} rows={2} placeholder="Any message to the customer…" />
            </div>
            <div className="flex gap-2">
              <Button variant="brand" disabled={submitting} onClick={() => doAction("accept", { responseNote: actionNote || undefined })} className="flex-1">
                {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Accept"}
              </Button>
              <Button variant="outline" disabled={submitting} onClick={() => doAction("reject", { responseNote: actionNote || undefined })} className="flex-1">
                Decline
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {isMatchmaker && request.status === "ACCEPTED" && (
        <Button variant="brand" disabled={submitting} onClick={() => doAction("start")} className="w-full">
          {submitting ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : null}
          Mark as Started
        </Button>
      )}

      {isMatchmaker && request.status === "IN_PROGRESS" && (
        <Button variant="brand" disabled={submitting} onClick={() => doAction("complete")} className="w-full">
          {submitting ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : null}
          Mark as Completed
        </Button>
      )}

      {/* Customer actions */}
      {isCustomer && ["PENDING", "ACCEPTED"].includes(request.status) && (
        <Button variant="outline" disabled={submitting} onClick={() => doAction("cancel")} className="w-full text-destructive">
          Cancel Request
        </Button>
      )}

      {isCustomer && request.status === "IN_PROGRESS" && (
        <div className="space-y-2">
          <div className="space-y-1">
            <Label htmlFor="dispute">Dispute reason</Label>
            <Textarea id="dispute" value={actionNote} onChange={(e) => setActionNote(e.target.value)} rows={2} placeholder="Describe the issue…" />
          </div>
          <Button variant="outline" disabled={submitting || actionNote.length < 10} onClick={() => doAction("dispute", { disputeReason: actionNote })} className="w-full text-destructive">
            Raise Dispute
          </Button>
        </div>
      )}

      {/* Review */}
      {isCustomer && request.status === "COMPLETED" && !request.review && (
        <Card>
          <CardHeader><CardTitle className="text-sm">Leave a Review</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <div className="flex gap-1">
              {[1,2,3,4,5].map((i) => (
                <button key={i} onClick={() => setRating(i)}>
                  <Star className={`h-6 w-6 ${i <= rating ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground/30"}`} />
                </button>
              ))}
            </div>
            <Textarea value={reviewText} onChange={(e) => setReviewText(e.target.value)} rows={3} placeholder="Share your experience…" />
            <Button variant="brand" disabled={submitting} onClick={submitReview} className="w-full">
              {submitting ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : null}
              Submit Review
            </Button>
          </CardContent>
        </Card>
      )}

      {request.review && (
        <Card>
          <CardHeader><CardTitle className="text-sm">Your Review</CardTitle></CardHeader>
          <CardContent>
            <div className="flex gap-1 mb-2">
              {[1,2,3,4,5].map((i) => (
                <Star key={i} className={`h-4 w-4 ${i <= request.review!.rating ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground/30"}`} />
              ))}
            </div>
            {request.review.review && <p className="text-sm">{request.review.review}</p>}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
