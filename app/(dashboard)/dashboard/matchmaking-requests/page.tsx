"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ChevronRight, Loader2 } from "lucide-react";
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

type Request = {
  id: string;
  status: string;
  createdAt: string;
  priceInr: number | null;
  service: { title: string; priceInr: number } | null;
  matchmaker: { displayName: string; photoUrl: string | null; isVerified: boolean };
  customer: { name: string | null; image: string | null };
};

function RequestCard({ request, role }: { request: Request; role: string }) {
  const badge = STATUS_BADGES[request.status] ?? { label: request.status, variant: "outline" as const };
  const price = request.priceInr ?? request.service?.priceInr;

  return (
    <Card className="hover:shadow-sm transition-shadow">
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <Badge variant={badge.variant} className="text-xs">{badge.label}</Badge>
              {request.service && (
                <span className="text-xs text-muted-foreground">{request.service.title}</span>
              )}
            </div>
            {role === "customer" ? (
              <p className="font-medium text-sm">{request.matchmaker.displayName}</p>
            ) : (
              <p className="font-medium text-sm">{request.customer.name ?? "Member"}</p>
            )}
            <p className="text-xs text-muted-foreground">
              {formatDistanceToNow(new Date(request.createdAt), { addSuffix: true })}
              {price && ` · ₹${(price / 100).toLocaleString("en-IN")}`}
            </p>
          </div>
          <Button variant="ghost" size="sm" className="shrink-0" asChild>
            <Link href={`/dashboard/matchmaking-requests/${request.id}`}>
              <ChevronRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function RequestList({ role }: { role: string }) {
  const [requests, setRequests] = useState<Request[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/matchmaking-requests?role=${role}`)
      .then((r) => r.json())
      .then((d) => setRequests(d.requests ?? []))
      .finally(() => setLoading(false));
  }, [role]);

  if (loading) return (
    <div className="flex justify-center py-8">
      <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
    </div>
  );

  if (requests.length === 0) return (
    <div className="text-center py-12 text-muted-foreground">
      <p className="text-sm">No requests yet.</p>
      {role === "customer" && (
        <Button variant="brand" size="sm" className="mt-3" asChild>
          <Link href="/dashboard/matchmakers">Find a Matchmaker</Link>
        </Button>
      )}
    </div>
  );

  return (
    <div className="space-y-3">
      {requests.map((r) => (
        <RequestCard key={r.id} request={r} role={role} />
      ))}
    </div>
  );
}

export default function MatchmakingRequestsPage() {
  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Matchmaking Requests</h1>
        <p className="text-muted-foreground text-sm mt-1">Track and manage your matchmaking engagements.</p>
      </div>

      <Tabs defaultValue="customer">
        <TabsList>
          <TabsTrigger value="customer">As Customer</TabsTrigger>
          <TabsTrigger value="matchmaker">As Matchmaker</TabsTrigger>
        </TabsList>
        <TabsContent value="customer" className="mt-4">
          <RequestList role="customer" />
        </TabsContent>
        <TabsContent value="matchmaker" className="mt-4">
          <RequestList role="matchmaker" />
        </TabsContent>
      </Tabs>
    </div>
  );
}
