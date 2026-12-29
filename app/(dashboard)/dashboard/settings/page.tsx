"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { Shield, User, Mail, CheckCircle2, AlertCircle, Trash2 } from "lucide-react";

const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required"),
    newPassword: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string(),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type PasswordForm = z.infer<typeof passwordSchema>;

export default function SettingsPage() {
  const { data: session } = useSession();
  const { toast } = useToast();
  const [pwLoading, setPwLoading] = useState(false);
  const [verifyLoading, setVerifyLoading] = useState(false);
  const [verifySent, setVerifySent] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(false);
  const [deletePassword, setDeletePassword] = useState("");
  const [deleteLoading, setDeleteLoading] = useState(false);

  async function deleteAccount() {
    if (!deletePassword) return;
    setDeleteLoading(true);
    try {
      const res = await fetch("/api/account/delete", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: deletePassword, confirmDeletion: true }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Deletion failed");
      toast({ title: "Account deleted", description: "Your data has been permanently removed." });
      window.location.href = "/";
    } catch (err) {
      toast({ title: "Deletion failed", description: err instanceof Error ? err.message : "Something went wrong", variant: "destructive" });
    } finally {
      setDeleteLoading(false);
    }
  }

  async function sendVerificationEmail() {
    setVerifyLoading(true);
    try {
      const res = await fetch("/api/auth/verify-email", { method: "POST" });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Failed to send email");
      setVerifySent(true);
      toast({ title: "Verification email sent", description: "Check your inbox." });
    } catch (err) {
      toast({ title: "Error", description: err instanceof Error ? err.message : "Something went wrong", variant: "destructive" });
    } finally {
      setVerifyLoading(false);
    }
  }

  const { register, handleSubmit, reset, formState: { errors } } = useForm<PasswordForm>({
    resolver: zodResolver(passwordSchema),
  });

  async function onChangePassword(data: PasswordForm) {
    setPwLoading(true);
    try {
      const res = await fetch("/api/settings/password", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword: data.currentPassword, newPassword: data.newPassword }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Failed to update password");
      toast({ title: "Password updated successfully." });
      reset();
    } catch (err) {
      toast({ title: "Error", description: err instanceof Error ? err.message : "Something went wrong", variant: "destructive" });
    } finally {
      setPwLoading(false);
    }
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Settings</h1>
        <p className="text-muted-foreground text-sm mt-1">Manage your account settings and preferences.</p>
      </div>

      {/* Account Info */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <User className="h-4 w-4" /> Account Information
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-muted-foreground">Name</p>
              <p className="font-medium">{session?.user?.name}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Email</p>
              <p className="font-medium">{session?.user?.email}</p>
            </div>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Roles</p>
            <p className="font-medium capitalize">{(session?.user as { roles?: string[] })?.roles?.map((r: string) => r.toLowerCase().replace(/_/g, " ")).join(", ") ?? "Member"}</p>
          </div>
          <Separator />
          <div className="flex items-center justify-between py-1">
            <div className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium">Email Verification</p>
                {(session?.user as { emailVerified?: string | null })?.emailVerified ? (
                  <p className="text-xs text-green-600 flex items-center gap-1">
                    <CheckCircle2 className="h-3 w-3" /> Verified
                  </p>
                ) : (
                  <p className="text-xs text-yellow-600 flex items-center gap-1">
                    <AlertCircle className="h-3 w-3" /> Not verified
                  </p>
                )}
              </div>
            </div>
            {!(session?.user as { emailVerified?: string | null })?.emailVerified && (
              <Button
                variant="outline"
                size="sm"
                disabled={verifyLoading || verifySent}
                onClick={sendVerificationEmail}
              >
                {verifyLoading ? "Sending…" : verifySent ? "Sent!" : "Verify Email"}
              </Button>
            )}
          </div>
          <p className="text-xs text-muted-foreground">
            To update your name or email address, please contact support. These changes require identity verification.
          </p>
        </CardContent>
      </Card>

      {/* Change Password */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Shield className="h-4 w-4" /> Change Password
          </CardTitle>
          <CardDescription>Use a strong password with at least 8 characters.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onChangePassword)} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="currentPassword">Current Password</Label>
              <Input id="currentPassword" type="password" {...register("currentPassword")} />
              {errors.currentPassword && <p className="text-xs text-destructive">{errors.currentPassword.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="newPassword">New Password</Label>
              <Input id="newPassword" type="password" {...register("newPassword")} />
              {errors.newPassword && <p className="text-xs text-destructive">{errors.newPassword.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="confirmPassword">Confirm New Password</Label>
              <Input id="confirmPassword" type="password" {...register("confirmPassword")} />
              {errors.confirmPassword && <p className="text-xs text-destructive">{errors.confirmPassword.message}</p>}
            </div>
            <Button type="submit" variant="brand" disabled={pwLoading}>
              {pwLoading ? "Updating…" : "Update Password"}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Privacy */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Privacy &amp; Data</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-between py-2">
            <div>
              <p className="font-medium text-sm">Download My Data</p>
              <p className="text-xs text-muted-foreground">Export all data we hold about your account as JSON.</p>
            </div>
            <a href="/api/account/export" download>
              <Button variant="outline" size="sm">Download</Button>
            </a>
          </div>
          <Separator />
          <div className="space-y-3 py-2">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-sm text-destructive">Delete Account</p>
                <p className="text-xs text-muted-foreground">Permanently delete your account and all personal data (DPDP Act right to erasure).</p>
              </div>
              {!deleteConfirm && (
                <Button
                  variant="outline"
                  size="sm"
                  className="text-destructive border-destructive/50 hover:bg-destructive/10"
                  onClick={() => setDeleteConfirm(true)}
                >
                  <Trash2 className="h-3 w-3 mr-1" />
                  Delete Account
                </Button>
              )}
            </div>
            {deleteConfirm && (
              <div className="rounded-lg border border-destructive/40 bg-destructive/5 p-4 space-y-3">
                <p className="text-sm font-medium text-destructive">This action is permanent and cannot be undone.</p>
                <p className="text-xs text-muted-foreground">
                  Your profile, photos, messages, and all personal data will be deleted. Enter your current password to confirm.
                </p>
                <div className="space-y-1.5">
                  <Label htmlFor="deletePassword">Current Password</Label>
                  <Input
                    id="deletePassword"
                    type="password"
                    value={deletePassword}
                    onChange={(e) => setDeletePassword(e.target.value)}
                    placeholder="Enter your password to confirm"
                  />
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="destructive"
                    size="sm"
                    disabled={deleteLoading || !deletePassword}
                    onClick={deleteAccount}
                  >
                    {deleteLoading ? "Deleting…" : "Permanently Delete My Account"}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => { setDeleteConfirm(false); setDeletePassword(""); }}
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
