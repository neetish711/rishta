"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatRelativeTime } from "@/lib/utils";
import { Users, Clock, CheckCircle2, XCircle, AlertCircle, MessageSquare, Share2, Mail, Phone, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

type Introduction = {
  id: string;
  status: string;
  message: string | null;
  createdAt: string;
  expiresAt: string | null;
  seekerProfileId: string;
  targetProfileId: string;
  seekerProfile: { id: string; displayName: string; ownerId: string; currentCity: string | null; currentState: string | null };
  targetProfile: { id: string; displayName: string; ownerId: string; currentCity: string | null; currentState: string | null };
  sharedContact?: { name: string | null; email: string | null; phone: string | null } | null;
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
  const router = useRouter();
  const [introductions, setIntroductions] = useState<Introduction[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<Record<string, boolean>>({});

  useEffect(() => {
    fetch("/api/introductions")
      .then((r) => r.json())
      .then((d) => setIntroductions(d.introductions ?? []))
      .catch(() => toast({ title: "Failed to load introductions", variant: "destructive" }))
      .finally(() => setLoading(false));
  }, [toast]);

  const pending = introductions.filter((i) => ["PENDING", "SEEKER_APPROVED", "TARGET_PENDING"].includes(i.status));
  const active = introductions.filter((i) => ["BOTH_APPROVED", "CONTACT_SHARED"].includes(i.status));
  const closed = introductions.filter((i) => ["DECLINED", "WITHDRAWN", "EXPIRED", "CLOSED"].includes(i.status));

  async function respond(introId: string, action: "accept" | "decline") {
    setActionLoading((p) => ({ ...p, [introId]: true }));
    const res = await fetch(`/api/introductions/${introId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    setActionLoading((p) => ({ ...p, [introId]: false }));
    if (res.ok) {
      toast({ title: action === "accept" ? "Introduction accepted!" : "Introduction declined." });
      setIntroductions((prev) =>
        prev.map((i) => (i.id === introId ? { ...i, status: action === "accept" ? "BOTH_APPROVED" : "DECLINED" } : i))
      );
    } else {
      toast({ title: "Action failed", variant: "destructive" });
    }
  }

  async function shareContact(introId: string) {
    setActionLoading((p) => ({ ...p, [`share-${introId}`]: true }));
    const res = await fetch(`/api/introductions/${introId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "share_contact" }),
    });
    setActionLoading((p) => ({ ...p, [`share-${introId}`]: false }));
    if (res.ok) {
      const data = await res.json();
      toast({ title: "Contact details revealed" });
      setIntroductions((prev) =>
        prev.map((i) =>
          i.id === introId
            ? { ...i, status: "CONTACT_SHARED", sharedContact: data.contact }
            : i
        )
      );
    } else {
      toast({ title: "Failed to share contact", variant: "destructive" });
    }
  }

  async function openConversation(introId: string) {
    setActionLoading((p) => ({ ...p, [`msg-${introId}`]: true }));
    const res = await fetch("/api/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ introductionId: introId }),
    });
    setActionLoading((p) => ({ ...p, [`msg-${introId}`]: false }));
    if (res.ok) {
      const data = await res.json();
      router.push(`/dashboard/messages/${data.conversation.id}`);
    } else {
      toast({ title: "Failed to open conversation", variant: "destructive" });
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
              <IntroCard
                key={intro.id}
                intro={intro}
                currentUserId={session?.user?.id}
                onShareContact={shareContact}
                onMessage={openConversation}
                actionLoading={actionLoading}
              />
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
  currentUserId,
  onRespond,
  onShareContact,
  onMessage,
  actionLoading = {},
}: {
  intro: Introduction;
  currentUserId?: string;
  onRespond?: (id: string, action: "accept" | "decline") => void;
  onShareContact?: (id: string) => void;
  onMessage?: (id: string) => void;
  actionLoading?: Record<string, boolean>;
}) {
  const cfg = STATUS_CONFIG[intro.status] ?? { label: intro.status, variant: "default" as const };
  const isActive = ["BOTH_APPROVED", "CONTACT_SHARED"].includes(intro.status);
  const shareKey = `share-${intro.id}`;
  const msgKey = `msg-${intro.id}`;

  return (
    <Card className={isActive ? "border-green-200 bg-green-50/30" : ""}>
      <CardContent className="p-4 space-y-3">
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
                <Button
                  size="sm"
                  variant="brand"
                  disabled={actionLoading[intro.id]}
                  onClick={() => onRespond(intro.id, "accept")}
                >
                  {actionLoading[intro.id] ? <Loader2 className="h-3 w-3 animate-spin" /> : "Accept"}
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={actionLoading[intro.id]}
                  onClick={() => onRespond(intro.id, "decline")}
                >
                  Decline
                </Button>
              </div>
            )}
          </div>
        </div>

        {/* Contact sharing and messaging for active introductions */}
        {isActive && (
          <div className="border-t pt-3 flex flex-wrap gap-2 items-start">
            {onMessage && (
              <Button
                size="sm"
                variant="brand"
                disabled={actionLoading[msgKey]}
                onClick={() => onMessage(intro.id)}
              >
                {actionLoading[msgKey] ? (
                  <Loader2 className="h-3 w-3 animate-spin mr-1" />
                ) : (
                  <MessageSquare className="h-3 w-3 mr-1" />
                )}
                Message
              </Button>
            )}
            {intro.status === "BOTH_APPROVED" && onShareContact && (
              <Button
                size="sm"
                variant="outline"
                disabled={actionLoading[shareKey]}
                onClick={() => onShareContact(intro.id)}
              >
                {actionLoading[shareKey] ? (
                  <Loader2 className="h-3 w-3 animate-spin mr-1" />
                ) : (
                  <Share2 className="h-3 w-3 mr-1" />
                )}
                Share Contact Details
              </Button>
            )}
            {intro.status === "CONTACT_SHARED" && intro.sharedContact && (
              <div className="flex flex-col gap-1 text-sm">
                <div className="flex items-center gap-1.5 text-muted-foreground">
                  <Mail className="h-3.5 w-3.5" />
                  <a href={`mailto:${intro.sharedContact.email}`} className="hover:underline">
                    {intro.sharedContact.email}
                  </a>
                </div>
                {intro.sharedContact.phone && (
                  <div className="flex items-center gap-1.5 text-muted-foreground">
                    <Phone className="h-3.5 w-3.5" />
                    <span>{intro.sharedContact.phone}</span>
                  </div>
                )}
              </div>
            )}
            {intro.status === "CONTACT_SHARED" && !intro.sharedContact && (
              <Button
                size="sm"
                variant="outline"
                disabled={actionLoading[shareKey]}
                onClick={() => onShareContact && onShareContact(intro.id)}
              >
                <Share2 className="h-3 w-3 mr-1" />
                View Contact Details
              </Button>
            )}
          </div>
        )}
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
