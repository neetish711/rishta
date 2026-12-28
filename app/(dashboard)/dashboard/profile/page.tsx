import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { formatDate, calculateAge, formatHeight } from "@/lib/utils";
import {
  User, Edit, Eye, EyeOff, Shield, Users, CheckCircle2,
  AlertCircle, Camera, PlusCircle
} from "lucide-react";
import { ProfileManagersList } from "@/components/profile/managers-list";
import { ProfileConsentBanner } from "@/components/profile/consent-banner";

export default async function ProfilePage() {
  const session = await auth();
  if (!session) redirect("/login");

  const profile = await db.matrimonialProfile.findFirst({
    where: { ownerId: session.user.id },
    include: {
      photos: { orderBy: { isPrimary: "desc" } },
      community: { select: { name: true, slug: true } },
      preferences: true,
      managers: {
        where: { isActive: true },
        include: {
          manager: { select: { id: true, name: true, email: true, image: true } },
          permissions: { where: { isActive: true } },
        },
      },
    },
  });

  if (!profile) {
    return (
      <div className="max-w-2xl">
        <div className="text-center py-16 space-y-4">
          <User className="h-16 w-16 mx-auto text-muted-foreground opacity-30" />
          <h1 className="text-2xl font-bold">No matrimonial profile yet</h1>
          <p className="text-muted-foreground">
            Create your matrimonial profile to start your search. Your profile won&apos;t be published until you give explicit consent.
          </p>
          <Button variant="brand" asChild>
            <Link href="/dashboard/profile/create">
              <PlusCircle className="mr-2 h-4 w-4" /> Create Profile
            </Link>
          </Button>
        </div>
      </div>
    );
  }

  const age = calculateAge(profile.dateOfBirth);

  return (
    <div className="max-w-4xl space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold">{profile.displayName}</h1>
            <StatusBadge status={profile.status} />
          </div>
          <p className="text-muted-foreground text-sm mt-1">
            {age} years · {profile.currentCity}, {profile.currentState}
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" asChild>
            <Link href={`/dashboard/profile/edit`}>
              <Edit className="mr-2 h-4 w-4" /> Edit Profile
            </Link>
          </Button>
          {profile.status === "ACTIVE" && (
            <Button variant="ghost" size="sm">
              <Eye className="mr-2 h-4 w-4" /> Preview
            </Button>
          )}
        </div>
      </div>

      {/* Consent banner */}
      <ProfileConsentBanner profile={profile} />

      <Tabs defaultValue="details">
        <TabsList>
          <TabsTrigger value="details">Profile Details</TabsTrigger>
          <TabsTrigger value="managers">Managers ({profile.managers.length})</TabsTrigger>
          <TabsTrigger value="privacy">Privacy</TabsTrigger>
          <TabsTrigger value="photos">Photos</TabsTrigger>
        </TabsList>

        <TabsContent value="details" className="space-y-4 mt-4">
          <Card>
            <CardHeader><CardTitle className="text-base">Basic Information</CardTitle></CardHeader>
            <CardContent>
              <dl className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm">
                <InfoField label="Date of Birth" value={formatDate(profile.dateOfBirth)} />
                <InfoField label="Age" value={`${age} years`} />
                <InfoField label="Gender" value={profile.gender} />
                <InfoField label="Marital Status" value={profile.maritalStatus?.replace(/_/g, " ")} />
                <InfoField label="Height" value={profile.heightCm ? formatHeight(profile.heightCm) : undefined} />
                <InfoField label="Mother Tongue" value={profile.motherTongue} />
              </dl>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-base">Location</CardTitle></CardHeader>
            <CardContent>
              <dl className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm">
                <InfoField label="Current City" value={profile.currentCity} />
                <InfoField label="Current State" value={profile.currentState} />
                <InfoField label="Native Place" value={profile.nativePlace} />
                <InfoField label="Native District" value={profile.nativeDistrict} />
              </dl>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-base">Education & Career</CardTitle></CardHeader>
            <CardContent>
              <dl className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm">
                <InfoField label="Education" value={profile.highestEducation} />
                <InfoField label="Field" value={profile.educationField} />
                <InfoField label="Occupation" value={profile.occupation} />
                <InfoField label="Employer Type" value={profile.employerType} />
                <InfoField label="Annual Income" value={profile.annualIncome} />
              </dl>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-base">Community & Background</CardTitle></CardHeader>
            <CardContent>
              <dl className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm">
                <InfoField label="Religion" value={profile.religion} />
                <InfoField label="Community" value={profile.community?.name ?? profile.caste} />
                <InfoField label="Caste" value={profile.caste} />
                <InfoField label="Sub-Caste" value={profile.subCaste} />
                <InfoField label="Gotra" value={profile.gotra} />
              </dl>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-base">Lifestyle</CardTitle></CardHeader>
            <CardContent>
              <dl className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm">
                <InfoField label="Diet" value={profile.diet} />
                <InfoField label="Smoking" value={profile.smoking} />
                <InfoField label="Drinking" value={profile.drinking} />
                <InfoField label="Family Type" value={profile.familyType?.replace(/_/g, " ")} />
              </dl>
            </CardContent>
          </Card>

          {profile.aboutMe && (
            <Card>
              <CardHeader><CardTitle className="text-base">About Me</CardTitle></CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">{profile.aboutMe}</p>
              </CardContent>
            </Card>
          )}

          {profile.partnerPreferences && (
            <Card>
              <CardHeader><CardTitle className="text-base">Partner Preferences</CardTitle></CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">{profile.partnerPreferences}</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="managers" className="mt-4">
          <ProfileManagersList profileId={profile.id} managers={profile.managers} />
        </TabsContent>

        <TabsContent value="privacy" className="mt-4 space-y-4">
          <Card>
            <CardHeader><CardTitle className="text-base">Visibility Settings</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">Profile Visibility</p>
                  <p className="text-xs text-muted-foreground">Who can see your profile in search results</p>
                </div>
                <Badge variant={profile.profileVisibility === "MEMBERS_ONLY" ? "info" : "secondary"}>
                  {profile.profileVisibility?.replace(/_/g, " ")}
                </Badge>
              </div>
              <Separator />
              <div className="flex items-center gap-2 text-sm">
                {profile.hidePhone ? <EyeOff className="h-4 w-4 text-green-600" /> : <Eye className="h-4 w-4 text-amber-600" />}
                Phone number is {profile.hidePhone ? "hidden" : "visible"}
              </div>
              <div className="flex items-center gap-2 text-sm">
                {profile.hideEmail ? <EyeOff className="h-4 w-4 text-green-600" /> : <Eye className="h-4 w-4 text-amber-600" />}
                Email address is {profile.hideEmail ? "hidden" : "visible"}
              </div>
              <Button variant="outline" size="sm" asChild>
                <Link href="/dashboard/profile/edit?tab=privacy">Edit Privacy Settings</Link>
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="photos" className="mt-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">Profile Photos</CardTitle>
                <Button variant="outline" size="sm">
                  <Camera className="mr-2 h-4 w-4" /> Add Photo
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {profile.photos.length === 0 ? (
                <div className="text-center py-8 text-sm text-muted-foreground">
                  <Camera className="h-10 w-10 mx-auto mb-2 opacity-30" />
                  No photos uploaded yet. Photos make your profile 3x more likely to get a response.
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-3">
                  {profile.photos.map((photo) => (
                    <div key={photo.id} className="relative aspect-square bg-muted rounded-lg overflow-hidden">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={photo.url} alt="Profile photo" className="w-full h-full object-cover" />
                      {photo.isPrimary && <div className="absolute top-1 left-1"><Badge variant="brand" className="text-xs">Primary</Badge></div>}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; variant: "default" | "success" | "warning" | "destructive" | "secondary" }> = {
    DRAFT: { label: "Draft", variant: "secondary" },
    PENDING_CONSENT: { label: "Pending Consent", variant: "warning" },
    ACTIVE: { label: "Active", variant: "success" },
    INACTIVE: { label: "Inactive", variant: "secondary" },
    SUSPENDED: { label: "Suspended", variant: "destructive" },
  };
  const s = map[status] ?? { label: status, variant: "secondary" as const };
  return <Badge variant={s.variant}>{s.label}</Badge>;
}

function InfoField({ label, value }: { label: string; value?: string | null }) {
  if (!value) return <div className="col-span-1"><dt className="text-xs text-muted-foreground">{label}</dt><dd className="font-medium text-muted-foreground">—</dd></div>;
  return <div className="col-span-1"><dt className="text-xs text-muted-foreground">{label}</dt><dd className="font-medium">{value}</dd></div>;
}
