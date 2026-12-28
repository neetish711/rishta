"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatRelativeTime } from "@/lib/utils";
import { Users, Clock, CheckCircle2, XCircle, AlertCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

type Introduction = {
  id: string;
  status: string;
  message: string | null;
  createdAt: string;
  expiresAt: string | null;
  seekerProfileId: string;
  targetProfileId: string;
  seekerProfile: { id: string; displayName: string; currentCity: string | null; currentState: string | null };
  targetProfile: { id: string; displayName: string; currentCity: string | null; currentState: string | null };
};

const STATUS_CONFIG: Record<string, { label: string; variant: "default" | "success" | "warning" | "destructive" | "info" }> = {
  PENDING: { label: "Pending", variant: "warning" },
  SEEKER_APPROVED: { label: "Awaiting Response", variant: "info" },
  TARGET_PENDING: { label: "Awaiting Response", variant: "info" },
  BOTH_APPROVED: { label: "Accepted", variant: "success" },
  CONTACT_SHARED: { label: "Connected", variant: "success" },
  DECLINED: { label: "Declined", variant: "destructive" },
  WITHDRAWN: { label: "Withdrawn", variant: "default" },
  EXPIRED: { label: "Expired", variant: "default" },
  CLOSED: { label: "Closed", variant: "default" },
};

export default function IntroductionsPage() {
  const { data: session } = useSession();
  const { toast } = useToast();
  const [introductions, setIntroductions] = useState<Introduction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/introductions")
      .then((r) => r.json())
      .then((d) => setIntroductions(d.introductions ?? []))
      .catch(() => toast({ title: "Failed to load introductions", variant: "destructive" }))
      .finally(() => setLoading(false));
  }, []);

  const pending = introductions.filter((i) => ["PENDING", "SEEKER_APPROVED", "TARGET_PENDING"].includes(i.status));
  const active = introductions.filter((i) => ["BOTH_APPROVED", "CONTACT_SHARED"].includes(i.status));
  const closed = introductions.filter((i) => ["DECLINED", "WITHDRAWN", "EXPIRED", "CLOSED"].includes(i.status));

  async function respond(introId: string, action: "accept" | "decline") {
    const res = await fetch(`/api/introductions/${introId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    if (res.ok) {
      toast({ title: action === "accept" ? "Introduction accepted!" : "Introduction declined." });
      setIntroductions((prev) =>
        prev.map((i) => (i.id === introId ? { ...i, status: action === "accept" ? "BOTH_APPROVED" : "DECLINED" } : i))
      );
    } else {
      toast({ title: "Action failed", variant: "destructive" });
    }
  }

  if (loading) {
    return (
      <div className="max-w-3xl space-y-4">
        <h1 className="text-2xl font-bold">Introductions</h1>
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 rounded-lg bg-muted animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Introductions</h1>
        <p className="text-muted-foreground text-sm mt-1">Manage your introduction requests and connections.</p>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <Clock className="h-8 w-8 text-yellow-500" />
            <div>
              <p className="text-2xl font-bold">{pending.length}</p>
              <p className="text-xs text-muted-foreground">Pending</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <CheckCircle2 className="h-8 w-8 text-green-500" />
            <div>
              <p className="text-2xl font-bold">{active.length}</p>
              <p className="text-xs text-muted-foreground">Active</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <XCircle className="h-8 w-8 text-muted-foreground" />
            <div>
              <p className="text-2xl font-bold">{closed.length}</p>
              <p className="text-xs text-muted-foreground">Closed</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="pending">
        <TabsList>
          <TabsTrigger value="pending">Pending ({pending.length})</TabsTrigger>
          <TabsTrigger value="active">Active ({active.length})</TabsTrigger>
          <TabsTrigger value="closed">Closed ({closed.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="pending" className="space-y-3 mt-4">
          {pending.length === 0 ? (
            <EmptyState icon={<Clock className="h-10 w-10" />} message="No pending introductions." />
          ) : (
            pending.map((intro) => (
              <IntroCard key={intro.id} intro={intro} onRespond={respond} />
            ))
          )}
        </TabsContent>

        <TabsContent value="active" className="space-y-3 mt-4">
          {active.length === 0 ? (
            <EmptyState icon={<Users className="h-10 w-10" />} message="No active connections yet." />
          ) : (
            active.map((intro) => (
              <IntroCard key={intro.id} intro={intro} />
            ))
          )}
        </TabsContent>

        <TabsContent value="closed" className="space-y-3 mt-4">
          {closed.length === 0 ? (
            <EmptyState icon={<AlertCircle className="h-10 w-10" />} message="No closed introductions." />
          ) : (
            closed.map((intro) => (
              <IntroCard key={intro.id} intro={intro} />
            ))
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

function IntroCard({
  intro,
  onRespond,
}: {
  intro: Introduction;
  onRespond?: (id: string, action: "accept" | "decline") => void;
}) {
  const cfg = STATUS_CONFIG[intro.status] ?? { label: intro.status, variant: "default" as const };

  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 space-y-1">
            <div className="flex items-center gap-2">
              <span className="font-medium">{intro.seekerProfile.displayName}</span>
              <span className="text-muted-foreground">→</span>
              <span className="font-medium">{intro.targetProfile.displayName}</span>
            </div>
            <div className="flex items-center gap-3 text-xs text-muted-foreground">
              <span>{intro.seekerProfile.currentCity ?? intro.seekerProfile.currentState}</span>
              <span>•</span>
              <span>{intro.targetProfile.currentCity ?? intro.targetProfile.currentState}</span>
              <span>•</span>
              <span>{formatRelativeTime(new Date(intro.createdAt))}</span>
            </div>
            {intro.message && (
              <p className="text-sm text-muted-foreground italic mt-2">"{intro.message}"</p>
            )}
          </div>
          <div className="flex flex-col items-end gap-2">
            <Badge variant={cfg.variant as "default"}>{cfg.label}</Badge>
            {["PENDING", "SEEKER_APPROVED", "TARGET_PENDING"].includes(intro.status) && onRespond && (
              <div className="flex gap-2">
                <Button size="sm" variant="brand" onClick={() => onRespond(intro.id, "accept")}>
                  Accept
                </Button>
                <Button size="sm" variant="outline" onClick={() => onRespond(intro.id, "decline")}>
                  Decline
                </Button>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function EmptyState({ icon, message }: { icon: React.ReactNode; message: string }) {
  return (
    <div className="text-center py-12 text-muted-foreground">
      <div className="flex justify-center mb-3 opacity-30">{icon}</div>
      <p>{message}</p>
    </div>
  );
}
