import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ChevronLeft, Users, ArrowRight, Clock, CheckCircle2, XCircle } from "lucide-react";
import { formatRelativeTime } from "@/lib/utils";
import { CollaborationActionButtons } from "@/components/matchmaker/collaboration-action-buttons";

export const metadata = { title: "Collaboration — Matchmaker" };

export default async function CollaborationPage() {
  const session = await auth();
  if (!session) redirect("/login");

  const mmProfile = await db.matchmakerProfile.findUnique({
    where: { userId: session.user.id },
    select: { id: true, displayName: true, isVerified: true },
  });

  if (!mmProfile) redirect("/dashboard/matchmaker");

  const [rawIncoming, rawOutgoing] = await Promise.all([
    db.collaborationRequest.findMany({
      where: { receiverId: mmProfile.id },
      include: {
        requester: { select: { id: true, displayName: true, businessName: true, isVerified: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    db.collaborationRequest.findMany({
      where: { requesterId: mmProfile.id },
      include: {
        receiver: { select: { id: true, displayName: true, businessName: true, isVerified: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  // Collect unique seeker profile IDs
  const seekerIds = [...new Set([...rawIncoming, ...rawOutgoing].map((r) => r.seekerProfileId))];
  const seekerProfiles = await db.matrimonialProfile.findMany({
    where: { id: { in: seekerIds } },
    select: { id: true, displayName: true },
  });
  const seekerMap = new Map(seekerProfiles.map((p) => [p.id, p]));

  const incoming = rawIncoming.map((r) => ({ ...r, seekerProfile: seekerMap.get(r.seekerProfileId) ?? { id: r.seekerProfileId, displayName: "Unknown" } }));
  const outgoing = rawOutgoing.map((r) => ({ ...r, seekerProfile: seekerMap.get(r.seekerProfileId) ?? { id: r.seekerProfileId, displayName: "Unknown" } }));

  const pendingIn = incoming.filter((r) => r.status === "REQUESTED");
  const activeRequests = [...incoming, ...outgoing].filter((r) => r.status === "ACCEPTED");

  return (
    <div className="max-w-4xl space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/dashboard/matchmaker"><ChevronLeft className="h-4 w-4 mr-1" />Matchmaker Hub</Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold">Matchmaker Collaboration</h1>
          <p className="text-muted-foreground text-sm">
            Work with other matchmakers to find the right match across networks.
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <Clock className="h-7 w-7 text-yellow-500" />
            <div>
              <p className="text-2xl font-bold">{pendingIn.length}</p>
              <p className="text-xs text-muted-foreground">Pending</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <CheckCircle2 className="h-7 w-7 text-green-500" />
            <div>
              <p className="text-2xl font-bold">{activeRequests.length}</p>
              <p className="text-xs text-muted-foreground">Active</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <Users className="h-7 w-7 text-brand-500" />
            <div>
              <p className="text-2xl font-bold">{outgoing.length}</p>
              <p className="text-xs text-muted-foreground">Sent</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="incoming">
        <TabsList>
          <TabsTrigger value="incoming">
            Incoming {pendingIn.length > 0 && `(${pendingIn.length} pending)`}
          </TabsTrigger>
          <TabsTrigger value="outgoing">Sent ({outgoing.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="incoming" className="space-y-3 mt-4">
          {incoming.length === 0 ? (
            <EmptyState message="No incoming collaboration requests." />
          ) : (
            incoming.map((req) => (
              <CollabCard
                key={req.id}
                direction="incoming"
                matchmakerName={req.requester.displayName || req.requester.businessName || "Unknown Matchmaker"}
                isVerified={req.requester.isVerified}
                seekerName={req.seekerProfile.displayName}
                status={req.status}
                message={req.message}
                createdAt={req.createdAt}
                requestId={req.id}
                mmProfileId={mmProfile.id}
              />
            ))
          )}
        </TabsContent>

        <TabsContent value="outgoing" className="space-y-3 mt-4">
          {outgoing.length === 0 ? (
            <EmptyState message="You haven't sent any collaboration requests yet." />
          ) : (
            outgoing.map((req) => (
              <CollabCard
                key={req.id}
                direction="outgoing"
                matchmakerName={req.receiver.displayName || req.receiver.businessName || "Unknown Matchmaker"}
                isVerified={req.receiver.isVerified}
                seekerName={req.seekerProfile.displayName}
                status={req.status}
                message={req.message}
                createdAt={req.createdAt}
                requestId={req.id}
                mmProfileId={mmProfile.id}
              />
            ))
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

const STATUS_CONFIG: Record<string, { label: string; variant: "default" | "warning" | "success" | "destructive" }> = {
  REQUESTED: { label: "Pending", variant: "warning" },
  ACCEPTED: { label: "Accepted", variant: "success" },
  REJECTED: { label: "Declined", variant: "destructive" },
  WITHDRAWN: { label: "Withdrawn", variant: "default" },
  COMPLETED: { label: "Completed", variant: "default" },
};

function CollabCard({
  direction, matchmakerName, isVerified, seekerName, status,
  message, createdAt, requestId, mmProfileId,
}: {
  direction: "incoming" | "outgoing";
  matchmakerName: string;
  isVerified: boolean;
  seekerName: string;
  status: string;
  message: string | null;
  createdAt: Date;
  requestId: string;
  mmProfileId: string;
}) {
  const cfg = STATUS_CONFIG[status] ?? { label: status, variant: "default" as const };

  return (
    <Card>
      <CardContent className="p-4 space-y-3">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-sm">
              {direction === "incoming" ? (
                <>
                  <span className="font-medium">{matchmakerName}</span>
                  {isVerified && <Badge variant="brand" className="text-xs py-0">Verified</Badge>}
                  <ArrowRight className="h-3 w-3 text-muted-foreground" />
                  <span className="text-muted-foreground">You</span>
                </>
              ) : (
                <>
                  <span className="text-muted-foreground">You</span>
                  <ArrowRight className="h-3 w-3 text-muted-foreground" />
                  <span className="font-medium">{matchmakerName}</span>
                  {isVerified && <Badge variant="brand" className="text-xs py-0">Verified</Badge>}
                </>
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              Regarding: <span className="font-medium">{seekerName}</span> · {formatRelativeTime(createdAt)}
            </p>
            {message && <p className="text-xs italic text-muted-foreground">"{message}"</p>}
          </div>
          <Badge variant={cfg.variant as "default"}>{cfg.label}</Badge>
        </div>
        {status === "REQUESTED" && direction === "incoming" && (
          <CollaborationActionButtons requestId={requestId} />
        )}
      </CardContent>
    </Card>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="text-center py-12 text-muted-foreground">
      <Users className="h-12 w-12 mx-auto mb-3 opacity-30" />
      <p>{message}</p>
    </div>
  );
}
