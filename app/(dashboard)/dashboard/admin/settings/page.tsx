import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ChevronLeft, Settings, Shield, Bell, Eye, Users, Info } from "lucide-react";
import { AdminSettingsForm } from "@/components/admin/settings-form";

export const metadata = { title: "Platform Settings — Admin" };

export default async function AdminSettingsPage() {
  const session = await auth();
  if (!session) redirect("/login");

  const isAdmin = await db.userRole.findFirst({
    where: { userId: session.user.id, role: "PLATFORM_ADMIN", isActive: true },
  });
  if (!isAdmin) redirect("/dashboard");

  // Count stats for context
  const [userCount, profileCount, matchmakerCount] = await Promise.all([
    db.user.count({ where: { isActive: true } }),
    db.matrimonialProfile.count({ where: { status: "ACTIVE" } }),
    db.matchmakerProfile.count({ where: { status: "ACTIVE" } }),
  ]);

  return (
    <div className="max-w-3xl space-y-5">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/dashboard/admin">
            <ChevronLeft className="h-4 w-4 mr-1" />Admin
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Settings className="h-6 w-6 text-brand-500" /> Platform Settings
          </h1>
          <p className="text-muted-foreground text-sm">
            Configuration for the Rishta matrimonial platform.
          </p>
        </div>
      </div>

      {/* Platform Stats Summary */}
      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-lg border p-3 text-center">
          <p className="text-2xl font-bold">{userCount}</p>
          <p className="text-xs text-muted-foreground">Active Users</p>
        </div>
        <div className="rounded-lg border p-3 text-center">
          <p className="text-2xl font-bold">{profileCount}</p>
          <p className="text-xs text-muted-foreground">Active Profiles</p>
        </div>
        <div className="rounded-lg border p-3 text-center">
          <p className="text-2xl font-bold">{matchmakerCount}</p>
          <p className="text-xs text-muted-foreground">Active Matchmakers</p>
        </div>
      </div>

      {/* Environment Info */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <Info className="h-4 w-4" /> Environment Configuration
          </CardTitle>
          <CardDescription>
            Runtime configuration from environment variables.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <div className="flex items-center justify-between py-1.5">
            <span className="text-muted-foreground">Email Provider</span>
            <Badge variant={process.env.SMTP_HOST ? "success" : "warning"} className="text-xs">
              {process.env.SMTP_HOST ? "Configured" : "Not configured — emails disabled"}
            </Badge>
          </div>
          <div className="flex items-center justify-between py-1.5">
            <span className="text-muted-foreground">Payment Provider</span>
            <Badge variant={process.env.RAZORPAY_KEY_ID ? "success" : "warning"} className="text-xs">
              {process.env.RAZORPAY_KEY_ID ? "Configured" : "Not configured — payments disabled"}
            </Badge>
          </div>
          <div className="flex items-center justify-between py-1.5">
            <span className="text-muted-foreground">Rate Limiting</span>
            <Badge variant="info" className="text-xs">
              Database-backed
            </Badge>
          </div>
          <div className="flex items-center justify-between py-1.5">
            <span className="text-muted-foreground">File Storage</span>
            <Badge variant="info" className="text-xs">
              Local disk (configure S3 for production)
            </Badge>
          </div>
          <div className="flex items-center justify-between py-1.5">
            <span className="text-muted-foreground">Database</span>
            <Badge variant="success" className="text-xs">Connected</Badge>
          </div>
        </CardContent>
      </Card>

      {/* Feature Flags */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <Eye className="h-4 w-4" /> Feature Availability
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <FeatureRow label="User Registration" enabled={process.env.ENABLE_REGISTRATION !== "false"} />
          <FeatureRow label="Payment Processing" enabled={process.env.ENABLE_PAYMENTS === "true"} />
          <FeatureRow label="Email Verification" enabled={!!process.env.SMTP_HOST} />
          <FeatureRow label="Community Features" enabled />
          <FeatureRow label="Matchmaker Features" enabled />
          <FeatureRow label="Introduction System" enabled />
          <FeatureRow label="Messaging" enabled />
          <Separator />
          <p className="text-xs text-muted-foreground">
            Feature flags are controlled via environment variables. See <code>.env.example</code> for all available options.
          </p>
        </CardContent>
      </Card>

      {/* Introduction Settings */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <Bell className="h-4 w-4" /> Introduction & Matching Settings
          </CardTitle>
        </CardHeader>
        <CardContent>
          <AdminSettingsForm />
        </CardContent>
      </Card>

      {/* Security */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <Shield className="h-4 w-4" /> Security Configuration
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <div className="flex items-center justify-between py-1.5">
            <span className="text-muted-foreground">Session Strategy</span>
            <Badge variant="default" className="text-xs">JWT</Badge>
          </div>
          <div className="flex items-center justify-between py-1.5">
            <span className="text-muted-foreground">Password Hashing</span>
            <Badge variant="default" className="text-xs">bcrypt cost 12</Badge>
          </div>
          <div className="flex items-center justify-between py-1.5">
            <span className="text-muted-foreground">Rate Limiting</span>
            <Badge variant="success" className="text-xs">Active — database-backed</Badge>
          </div>
          <div className="flex items-center justify-between py-1.5">
            <span className="text-muted-foreground">Secure Cookies</span>
            <Badge
              variant={process.env.NODE_ENV === "production" ? "success" : "warning"}
              className="text-xs"
            >
              {process.env.NODE_ENV === "production" ? "Enabled" : "Development mode"}
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* Admin Accounts */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <Users className="h-4 w-4" /> Admin Account Management
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-sm text-muted-foreground">
            Admin role assignments are managed via the user management interface. Admin permissions
            cannot be granted through this UI for security reasons — use the database or server-side
            seeding for initial admin setup.
          </p>
          <Button variant="outline" size="sm" asChild>
            <Link href="/dashboard/admin/users?role=PLATFORM_ADMIN">
              View Admin Users
            </Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

function FeatureRow({ label, enabled }: { label: string; enabled: boolean }) {
  return (
    <div className="flex items-center justify-between py-1.5">
      <span className="text-muted-foreground">{label}</span>
      <Badge variant={enabled ? "success" : "warning"} className="text-xs">
        {enabled ? "Enabled" : "Disabled"}
      </Badge>
    </div>
  );
}
