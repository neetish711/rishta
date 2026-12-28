import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  User, Heart, Search, MessageSquare, Bell, ArrowRight,
  CheckCircle2, Clock, AlertCircle
} from "lucide-react";
import { calculateAge, formatRelativeTime } from "@/lib/utils";

export default async function DashboardPage() {
  const session = await auth();
  if (!session) return null;

  const userId = session.user.id;

  // Fetch user's profile
  const profile = await db.matrimonialProfile.findFirst({
    where: { ownerId: userId },
    include: { photos: { where: { isPrimary: true } } },
  });

  // Count unread notifications
  const unreadNotifications = await db.notification.count({
    where: { userId, isRead: false },
  });

  // Count pending introductions
  const pendingIntroductions = profile
    ? await db.introduction.count({
        where: {
          OR: [
            { seekerProfileId: profile.id, status: "TARGET_PENDING" },
            { targetProfileId: profile.id, status: "PENDING" },
          ],
        },
      })
    : 0;

  // Shortlists count
  const shortlistCount = await db.shortlist.count({ where: { userId } });

  // Recent notifications
  const recentNotifications = await db.notification.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: 5,
  });

  // Profile completion score
  const profileScore = profile ? calculateProfileScore(profile) : 0;

  return (
    <div className="max-w-5xl space-y-6">
      {/* Welcome */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Welcome back, {session.user.name?.split(" ")[0]}
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Here&apos;s what&apos;s happening with your matrimonial search.
          </p>
        </div>
        {unreadNotifications > 0 && (
          <Link href="/dashboard/notifications">
            <Badge variant="destructive" className="gap-1">
              <Bell className="h-3 w-3" />
              {unreadNotifications} new
            </Badge>
          </Link>
        )}
      </div>

      {/* Profile status banner */}
      {!profile && (
        <Card className="border-brand-200 bg-brand-50">
          <CardContent className="flex items-center justify-between p-6">
            <div className="space-y-1">
              <p className="font-semibold text-brand-800">Create your matrimonial profile</p>
              <p className="text-sm text-brand-700">Your account is ready. Add your matrimonial profile to start your search.</p>
            </div>
            <Button variant="brand" size="sm" asChild>
              <Link href="/dashboard/profile/create">
                Get Started <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      )}

      {profile && profile.status !== "ACTIVE" && (
        <Card className="border-amber-200 bg-amber-50">
          <CardContent className="flex items-center justify-between p-6">
            <div className="flex items-center gap-3">
              <AlertCircle className="h-5 w-5 text-amber-600" />
              <div className="space-y-1">
                <p className="font-semibold text-amber-800">Profile not yet published</p>
                <p className="text-sm text-amber-700">
                  {profile.status === "DRAFT"
                    ? "Complete your profile and give consent to publish it."
                    : profile.status === "PENDING_CONSENT"
                    ? "Your profile needs your explicit consent before it can be discovered."
                    : "Your profile is currently inactive."}
                </p>
              </div>
            </div>
            <Button variant="outline" size="sm" className="border-amber-300 text-amber-700 hover:bg-amber-100" asChild>
              <Link href="/dashboard/profile">View Profile</Link>
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Stats */}
      <div className="grid gap-4 grid-cols-2 sm:grid-cols-4">
        {[
          { icon: Heart, label: "Matches", value: profile ? "Browse" : "—", href: "/dashboard/matches", color: "text-pink-600" },
          { icon: User, label: "Introductions", value: pendingIntroductions > 0 ? `${pendingIntroductions} pending` : "0", href: "/dashboard/introductions", color: "text-blue-600" },
          { icon: Search, label: "Shortlisted", value: shortlistCount.toString(), href: "/dashboard/shortlist", color: "text-green-600" },
          { icon: MessageSquare, label: "Messages", value: "0 unread", href: "/dashboard/messages", color: "text-purple-600" },
        ].map((stat) => (
          <Link key={stat.href} href={stat.href}>
            <div className="stat-card hover:shadow-md transition-shadow cursor-pointer">
              <div className="flex items-center gap-2 mb-3">
                <stat.icon className={`h-4 w-4 ${stat.color}`} />
                <span className="text-xs text-muted-foreground">{stat.label}</span>
              </div>
              <div className="text-lg font-semibold">{stat.value}</div>
            </div>
          </Link>
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Profile completion */}
        {profile && (
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Profile completion</CardTitle>
              <CardDescription>A complete profile gets better matches.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-muted-foreground">Overall</span>
                  <span className="font-semibold">{profileScore}%</span>
                </div>
                <Progress value={profileScore} className="h-2" />
              </div>
              <div className="space-y-2">
                {getProfileChecklist(profile).map((item) => (
                  <div key={item.label} className="flex items-center gap-2 text-sm">
                    {item.done ? (
                      <CheckCircle2 className="h-4 w-4 text-green-600 shrink-0" />
                    ) : (
                      <Clock className="h-4 w-4 text-muted-foreground shrink-0" />
                    )}
                    <span className={item.done ? "text-foreground" : "text-muted-foreground"}>{item.label}</span>
                  </div>
                ))}
              </div>
              <Button variant="outline" size="sm" asChild>
                <Link href="/dashboard/profile">Complete Profile</Link>
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Recent notifications */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">Recent activity</CardTitle>
              <Link href="/dashboard/notifications" className="text-xs text-primary hover:underline">
                View all
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            {recentNotifications.length === 0 ? (
              <div className="text-center py-8 text-sm text-muted-foreground">
                <Bell className="h-8 w-8 mx-auto mb-2 opacity-30" />
                No notifications yet. Create your profile to get started.
              </div>
            ) : (
              <div className="space-y-3">
                {recentNotifications.map((n) => (
                  <div key={n.id} className={`flex items-start gap-3 text-sm ${!n.isRead ? "font-medium" : ""}`}>
                    <div className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${!n.isRead ? "bg-brand-500" : "bg-muted"}`} />
                    <div className="flex-1 min-w-0">
                      <p className="truncate">{n.title}</p>
                      <p className="text-xs text-muted-foreground">{formatRelativeTime(n.createdAt)}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Quick actions */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Quick actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { href: "/dashboard/profile", label: "Edit Profile", icon: User },
              { href: "/dashboard/matches", label: "Find Matches", icon: Search },
              { href: "/dashboard/introductions", label: "Introductions", icon: Heart },
              { href: "/dashboard/settings", label: "Settings", icon: Bell },
            ].map((action) => (
              <Button key={action.href} variant="outline" size="sm" asChild className="h-auto flex-col gap-1 py-3">
                <Link href={action.href}>
                  <action.icon className="h-4 w-4" />
                  <span className="text-xs">{action.label}</span>
                </Link>
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function calculateProfileScore(profile: Record<string, unknown>): number {
  const checks = [
    profile.displayName, profile.dateOfBirth, profile.gender,
    profile.currentCity, profile.highestEducation, profile.occupation,
    profile.aboutMe, profile.motherTongue, profile.partnerPreferences,
  ];
  const filled = checks.filter(Boolean).length;
  return Math.round((filled / checks.length) * 100);
}

function getProfileChecklist(profile: Record<string, unknown>) {
  return [
    { label: "Basic details added", done: !!(profile.dateOfBirth && profile.gender) },
    { label: "Education & occupation added", done: !!(profile.highestEducation && profile.occupation) },
    { label: "About me written", done: !!profile.aboutMe },
    { label: "Partner preferences set", done: !!profile.partnerPreferences },
    { label: "Profile photo uploaded", done: false }, // photos checked separately
    { label: "Profile published (consent given)", done: !!(profile.consentGiven) },
  ];
}
