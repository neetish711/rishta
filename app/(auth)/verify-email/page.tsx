"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { CheckCircle2, XCircle, Loader2 } from "lucide-react";

function VerifyEmailForm() {
  const params = useSearchParams();
  const router = useRouter();
  const token = params.get("token");
  const userId = params.get("userId");

  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (!token || !userId) {
      setStatus("error");
      setErrorMsg("Invalid verification link.");
      return;
    }

    fetch(`/api/auth/verify-email?token=${token}&userId=${userId}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.success) setStatus("success");
        else { setStatus("error"); setErrorMsg(d.error ?? "Verification failed."); }
      })
      .catch(() => { setStatus("error"); setErrorMsg("An unexpected error occurred."); });
  }, [token, userId]);

  if (status === "loading") {
    return (
      <div className="flex flex-col items-center gap-4 py-12">
        <Loader2 className="h-10 w-10 animate-spin text-brand-500" />
        <p className="text-muted-foreground">Verifying your email…</p>
      </div>
    );
  }

  if (status === "success") {
    return (
      <div className="flex flex-col items-center gap-4 py-12">
        <CheckCircle2 className="h-14 w-14 text-green-500" />
        <h2 className="text-xl font-bold">Email verified!</h2>
        <p className="text-muted-foreground text-sm text-center">
          Your email address has been verified. You can now use all features.
        </p>
        <Button variant="brand" onClick={() => router.push("/dashboard")}>
          Go to dashboard
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-4 py-12">
      <XCircle className="h-14 w-14 text-destructive" />
      <h2 className="text-xl font-bold">Verification failed</h2>
      <p className="text-muted-foreground text-sm text-center">{errorMsg}</p>
      <div className="flex gap-3">
        <Button variant="outline" asChild>
          <Link href="/login">Sign in</Link>
        </Button>
        <Button variant="brand" asChild>
          <Link href="/dashboard/settings">Resend email</Link>
        </Button>
      </div>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="w-full max-w-sm rounded-xl border p-8 shadow-md">
        <div className="text-center mb-2">
          <h1 className="text-2xl font-bold">Email Verification</h1>
        </div>
        <Suspense fallback={
          <div className="flex justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        }>
          <VerifyEmailForm />
        </Suspense>
      </div>
    </div>
  );
}
