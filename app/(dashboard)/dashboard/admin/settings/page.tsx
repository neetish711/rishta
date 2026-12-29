import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ChevronLeft, Settings, Shield, Info } from "lucide-react";
import { PlatformSettingsForm } from "@/components/admin/platform-settings-form";

export const metadata = { title: "Platform Settings — Admin" };

export default async function AdminSettingsPage() {
  const session = await auth();
  if (!session) redirect("/login");

  const isAdmin = await db.userRole.findFirst({
    where: { userId: session.user.id, role: "PLATFORM_ADMIN", isActive: true },
  });
  if (!isAdmin) redirect("/dashboard");

  const settings = await db.platformSettings.upsert({
    where: { id: "singleton" },
    create: { id: "singleton" },
    update: {},
  });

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
            All settings persist to the database immediately on save.
          </p>
        </div>
      </div>

      {/* Settings form */}
      <Card>
        <CardContent className="p-5">
          <PlatformSettingsForm initial={settings} />
        </CardContent>
      </Card>

      {/* Environment info */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <Info className="h-4 w-4" /> Environment Configuration
          </CardTitle>
          <CardDescription>
            Infrastructure settings that must be changed via environment variables.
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
            <span className="text-muted-foreground">Database</span>
            <Badge variant="success" className="text-xs">Connected</Badge>
          </div>
          <div className="flex items-center justify-between py-1.5">
            <span className="text-muted-foreground">Session Strategy</span>
            <Badge variant="default" className="text-xs">JWT</Badge>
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

      {/* Security notes */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <Shield className="h-4 w-4" /> Security Configuration
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-muted-foreground">
          <p>Password hashing uses bcrypt cost 12. Session tokens are JWT-signed and stored in HTTP-only cookies.</p>
          <p>Admin accounts cannot be created from this UI for security — use the database seed or CLI for initial admin setup.</p>
          <div className="pt-2">
            <Button variant="outline" size="sm" asChild>
              <Link href="/dashboard/admin/users?role=PLATFORM_ADMIN">View Admin Users</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
