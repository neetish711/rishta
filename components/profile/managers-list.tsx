"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";
import { UserPlus, Trash2, Loader2, Shield } from "lucide-react";

interface Manager {
  id: string;
  manager: { id: string; name: string | null; email: string; image: string | null };
  permissions: { permission: string }[];
  isActive: boolean;
}

const PERMISSION_LABELS: Record<string, string> = {
  VIEW_PROFILE: "View",
  EDIT_PROFILE: "Edit",
  MANAGE_PREFERENCES: "Preferences",
  VIEW_MATCHES: "Matches",
  REQUEST_INTRODUCTIONS: "Introductions",
  MANAGE_INTRODUCTIONS: "Manage Intros",
  SHARE_CONTACT: "Share Contact",
  MANAGE_PHOTOS: "Photos",
  PUBLISH_PROFILE: "Publish",
};

export function ProfileManagersList({
  profileId,
  managers,
}: {
  profileId: string;
  managers: Manager[];
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [revoking, setRevoking] = useState<string | null>(null);

  const revokeManager = async (managerId: string) => {
    setRevoking(managerId);
    const res = await fetch(`/api/profiles/${profileId}/managers/${managerId}`, {
      method: "DELETE",
    });
    setRevoking(null);
    if (res.ok) {
      toast({ title: "Access revoked", description: "Manager no longer has access to your profile." });
      router.refresh();
    } else {
      toast({ title: "Error", description: "Could not revoke access.", variant: "destructive" });
    }
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-base">Profile Managers</CardTitle>
              <CardDescription>
                People who can help manage your matrimonial search. You control exactly what they can do.
              </CardDescription>
            </div>
            <Button variant="outline" size="sm">
              <UserPlus className="mr-2 h-4 w-4" /> Invite Manager
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {managers.length === 0 ? (
            <div className="text-center py-8 text-sm text-muted-foreground">
              <Shield className="h-10 w-10 mx-auto mb-2 opacity-30" />
              No managers yet. You can invite a family member or professional matchmaker.
            </div>
          ) : (
            <div className="space-y-4">
              {managers.map((manager) => (
                <div key={manager.id} className="flex items-start justify-between gap-4 p-4 rounded-lg border">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-9 w-9">
                      <AvatarImage src={manager.manager.image ?? ""} />
                      <AvatarFallback className="bg-muted text-xs">
                        {manager.manager.name?.slice(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="text-sm font-medium">{manager.manager.name}</p>
                      <p className="text-xs text-muted-foreground">{manager.manager.email}</p>
                      <div className="flex flex-wrap gap-1 mt-1.5">
                        {manager.permissions.map((p) => (
                          <Badge key={p.permission} variant="secondary" className="text-xs py-0 px-1.5">
                            {PERMISSION_LABELS[p.permission] ?? p.permission}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-destructive hover:text-destructive hover:bg-destructive/10"
                    onClick={() => revokeManager(manager.id)}
                    disabled={revoking === manager.id}
                  >
                    {revoking === manager.id
                      ? <Loader2 className="h-4 w-4 animate-spin" />
                      : <Trash2 className="h-4 w-4" />}
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
