import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { calculateAge, formatDate, formatHeight, formatRelativeTime } from "@/lib/utils";
import { ChevronLeft, FileText, MessageSquare } from "lucide-react";
import { MatchmakerNoteForm } from "@/components/matchmaker/note-form";

export default async function ClientProfilePage({
  params,
}: {
  params: Promise<{ profileId: string }>;
}) {
  const session = await auth();
  if (!session) return null;

  const { profileId } = await params;

  // Verify this matchmaker manages this profile
  const managerRecord = await db.profileManager.findFirst({
    where: { managerId: session.user.id, profileId, isActive: true },
    include: { permissions: { where: { isActive: true } } },
  });
  if (!managerRecord) redirect("/dashboard/matchmaker/clients");

  const profile = await db.matrimonialProfile.findUnique({
    where: { id: profileId },
    include: {
      community: { select: { name: true } },
      photos: { orderBy: { isPrimary: "desc" } },
    },
  });
  if (!profile) notFound();

  // MatchmakerNote uses MatchmakerProfile.id, not User.id
  const myMatchmakerProfile = await db.matchmakerProfile.findFirst({
    where: { userId: session.user.id },
    select: { id: true },
  });

  const notes = myMatchmakerProfile
    ? await db.matchmakerNote.findMany({
        where: { matchmakerId: myMatchmakerProfile.id, profileId },
        orderBy: { updatedAt: "desc" },
      })
    : [];

  const introductions = await db.introduction.findMany({
    where: {
      OR: [{ seekerProfileId: profileId }, { targetProfileId: profileId }],
    },
    include: {
      seekerProfile: { select: { displayName: true } },
      targetProfile: { select: { displayName: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 10,
  });

  const age = calculateAge(profile.dateOfBirth);
  const perms = managerRecord.permissions.map((p) => p.permission);
  const canEdit = perms.includes("EDIT_PROFILE");
  const canIntro = perms.includes("REQUEST_INTRODUCTIONS");

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/dashboard/matchmaker/clients">
            <ChevronLeft className="h-4 w-4 mr-1" /> Clients
          </Link>
        </Button>
      </div>

      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">{profile.displayName}</h1>
          <p className="text-muted-foreground text-sm mt-1">
            {age} · {profile.gender} · {profile.currentCity ?? profile.currentState ?? "India"}
          </p>
        </div>
        <div className="flex gap-2">
          <Badge variant={profile.status === "ACTIVE" ? "success" : "warning"}>{profile.status}</Badge>
          {canEdit && (
            <Button size="sm" variant="outline" asChild>
              <Link href={`/dashboard/profile/edit?profileId=${profileId}`}>Edit Profile</Link>
            </Button>
          )}
        </div>
      </div>

      {/* Your permissions */}
      <Card>
        <CardContent className="p-4">
          <p className="text-xs text-muted-foreground mb-2">Your permissions for this profile:</p>
          <div className="flex gap-1.5 flex-wrap">
            {perms.map((p) => (
              <Badge key={p} variant="default" className="text-xs font-normal">
                {p.replace(/_/g, " ")}
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="details">
        <TabsList>
          <TabsTrigger value="details">Profile Details</TabsTrigger>
          <TabsTrigger value="introductions">Introductions ({introductions.length})</TabsTrigger>
          <TabsTrigger value="notes">Private Notes ({notes.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="details" className="mt-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Card>
              <CardHeader><CardTitle className="text-sm">Personal</CardTitle></CardHeader>
              <CardContent className="space-y-2 text-sm">
                <InfoRow label="Date of Birth" value={formatDate(profile.dateOfBirth)} />
                <InfoRow label="Age" value={`${age} years`} />
                <InfoRow label="Height" value={profile.heightCm ? formatHeight(profile.heightCm) : null} />
                <InfoRow label="Complexion" value={profile.complexion} />
                <InfoRow label="Diet" value={profile.diet} />
              </CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle className="text-sm">Background</CardTitle></CardHeader>
              <CardContent className="space-y-2 text-sm">
                <InfoRow label="Religion" value={profile.religion} />
                <InfoRow label="Caste" value={profile.caste} />
                <InfoRow label="Subcaste" value={profile.subCaste} />
                <InfoRow label="Mother Tongue" value={profile.motherTongue} />
                <InfoRow label="Community" value={profile.communityId ?? null} />
              </CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle className="text-sm">Education &amp; Career</CardTitle></CardHeader>
              <CardContent className="space-y-2 text-sm">
                <InfoRow label="Education" value={profile.highestEducation} />
                <InfoRow label="Field" value={profile.educationField} />
                <InfoRow label="Occupation" value={profile.occupation} />
                <InfoRow label="Employer" value={profile.employerType} />
              </CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle className="text-sm">About</CardTitle></CardHeader>
              <CardContent className="text-sm">
                {profile.aboutMe ? (
                  <p className="text-muted-foreground">{profile.aboutMe}</p>
                ) : (
                  <p className="text-muted-foreground italic">Not filled in</p>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="introductions" className="mt-4">
          {introductions.length === 0 ? (
            <div className="text-center py-10 text-muted-foreground">No introductions yet.</div>
          ) : (
            <div className="space-y-2">
              {introductions.map((intro) => (
                <Card key={intro.id}>
                  <CardContent className="p-4 flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium">
                        {intro.seekerProfile.displayName} → {intro.targetProfile.displayName}
                      </p>
                      <p className="text-xs text-muted-foreground">{formatRelativeTime(new Date(intro.createdAt))}</p>
                    </div>
                    <Badge variant={["BOTH_APPROVED", "CONTACT_SHARED"].includes(intro.status) ? "success" : intro.status === "DECLINED" ? "destructive" : "warning"}>
                      {intro.status}
                    </Badge>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="notes" className="mt-4 space-y-4">
          <MatchmakerNoteForm profileId={profileId} matchmakerId={session.user.id} />
          {notes.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground text-sm">
              <FileText className="h-8 w-8 mx-auto mb-2 opacity-30" />
              No notes yet. Notes are private to you.
            </div>
          ) : (
            <div className="space-y-2">
              {notes.map((note) => (
                <Card key={note.id}>
                  <CardContent className="p-4">
                    <p className="text-sm">{note.content}</p>
                    <p className="text-xs text-muted-foreground mt-1">{formatRelativeTime(new Date(note.createdAt))}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string | null | undefined }) {
  if (!value) return null;
  return (
    <div className="flex justify-between gap-2">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium text-right">{value}</span>
    </div>
  );
}
