"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Save } from "lucide-react";

type Settings = {
  appName: string;
  appTagline: string;
  appDescription: string;
  supportEmail: string;
  supportPhone: string | null;
  businessAddress: string | null;
  logoUrl: string | null;
  heroBadge: string;
  heroHeading: string;
  heroTagline: string;
  heroCTAPrimary: string;
  heroCTASecondary: string;
  heroSubtext: string;
  ctaHeading: string;
  ctaBody: string;
  socialTwitter: string | null;
  socialInstagram: string | null;
  socialFacebook: string | null;
  socialLinkedIn: string | null;
  socialYouTube: string | null;
  enableRegistration: boolean;
  enablePayments: boolean;
  enableMessaging: boolean;
  enableCommunities: boolean;
  maintenanceMode: boolean;
  maintenanceMessage: string | null;
  introductionExpiryDays: number;
};

type Tab = "identity" | "homepage" | "features" | "social" | "operational";

const TABS: { key: Tab; label: string }[] = [
  { key: "identity", label: "Site Identity" },
  { key: "homepage", label: "Homepage" },
  { key: "features", label: "Features" },
  { key: "social", label: "Social Links" },
  { key: "operational", label: "Operational" },
];

export function PlatformSettingsForm({ initial }: { initial: Settings }) {
  const { toast } = useToast();
  const [tab, setTab] = useState<Tab>("identity");
  const [form, setForm] = useState<Settings>(initial);
  const [saving, setSaving] = useState(false);

  function set<K extends keyof Settings>(key: K, value: Settings[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function save() {
    setSaving(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ title: "Error", description: data.error ?? "Failed to save settings", variant: "destructive" });
        return;
      }
      toast({ title: "Settings saved", description: "Platform settings updated successfully." });
    } finally {
      setSaving(false);
    }
  }

  const str = (v: string | null) => v ?? "";

  return (
    <div className="space-y-5">
      {/* Tab nav */}
      <div className="flex gap-1 flex-wrap border-b pb-1">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`px-3 py-1.5 text-sm rounded-t transition-colors ${
              tab === t.key
                ? "bg-background border border-b-background -mb-px font-medium text-foreground"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Site Identity */}
      {tab === "identity" && (
        <div className="space-y-4">
          <Field label="App Name" id="appName">
            <Input id="appName" value={form.appName} onChange={(e) => set("appName", e.target.value)} />
          </Field>
          <Field label="Tagline" id="appTagline" hint="Shown in page titles and meta">
            <Input id="appTagline" value={form.appTagline} onChange={(e) => set("appTagline", e.target.value)} />
          </Field>
          <Field label="Description" id="appDescription" hint="Used in OpenGraph/meta description">
            <Textarea id="appDescription" rows={2} value={form.appDescription} onChange={(e) => set("appDescription", e.target.value)} />
          </Field>
          <Field label="Support Email" id="supportEmail">
            <Input id="supportEmail" type="email" value={form.supportEmail} onChange={(e) => set("supportEmail", e.target.value)} />
          </Field>
          <Field label="Support Phone" id="supportPhone">
            <Input id="supportPhone" value={str(form.supportPhone)} onChange={(e) => set("supportPhone", e.target.value || null)} />
          </Field>
          <Field label="Business Address" id="businessAddress">
            <Textarea id="businessAddress" rows={2} value={str(form.businessAddress)} onChange={(e) => set("businessAddress", e.target.value || null)} />
          </Field>
          <Field label="Logo URL" id="logoUrl" hint="Full URL to your logo image">
            <Input id="logoUrl" value={str(form.logoUrl)} onChange={(e) => set("logoUrl", e.target.value || null)} />
          </Field>
        </div>
      )}

      {/* Homepage */}
      {tab === "homepage" && (
        <div className="space-y-4">
          <Field label="Hero Badge Text" id="heroBadge" hint='e.g. "Himachali Community — Launching 2026"'>
            <Input id="heroBadge" value={form.heroBadge} onChange={(e) => set("heroBadge", e.target.value)} />
          </Field>
          <Field label="Hero Heading" id="heroHeading">
            <Textarea id="heroHeading" rows={2} value={form.heroHeading} onChange={(e) => set("heroHeading", e.target.value)} />
          </Field>
          <Field label="Hero Tagline" id="heroTagline">
            <Textarea id="heroTagline" rows={3} value={form.heroTagline} onChange={(e) => set("heroTagline", e.target.value)} />
          </Field>
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Primary CTA Text" id="heroCTAPrimary">
              <Input id="heroCTAPrimary" value={form.heroCTAPrimary} onChange={(e) => set("heroCTAPrimary", e.target.value)} />
            </Field>
            <Field label="Secondary CTA Text" id="heroCTASecondary">
              <Input id="heroCTASecondary" value={form.heroCTASecondary} onChange={(e) => set("heroCTASecondary", e.target.value)} />
            </Field>
          </div>
          <Field label="Hero Sub-text" id="heroSubtext" hint="Small text below the CTA buttons">
            <Input id="heroSubtext" value={form.heroSubtext} onChange={(e) => set("heroSubtext", e.target.value)} />
          </Field>
          <Field label="Bottom CTA Heading" id="ctaHeading">
            <Input id="ctaHeading" value={form.ctaHeading} onChange={(e) => set("ctaHeading", e.target.value)} />
          </Field>
          <Field label="Bottom CTA Body" id="ctaBody">
            <Textarea id="ctaBody" rows={2} value={form.ctaBody} onChange={(e) => set("ctaBody", e.target.value)} />
          </Field>
        </div>
      )}

      {/* Features */}
      {tab === "features" && (
        <div className="space-y-4">
          <ToggleField
            label="User Registration"
            hint="Allow new users to create accounts"
            checked={form.enableRegistration}
            onChange={(v) => set("enableRegistration", v)}
          />
          <ToggleField
            label="Payment Processing"
            hint="Enable Razorpay payment flows (requires Razorpay credentials in environment)"
            checked={form.enablePayments}
            onChange={(v) => set("enablePayments", v)}
          />
          <ToggleField
            label="Messaging"
            hint="Allow users to send direct messages"
            checked={form.enableMessaging}
            onChange={(v) => set("enableMessaging", v)}
          />
          <ToggleField
            label="Community Features"
            hint="Enable community creation and participation"
            checked={form.enableCommunities}
            onChange={(v) => set("enableCommunities", v)}
          />
        </div>
      )}

      {/* Social Links */}
      {tab === "social" && (
        <div className="space-y-4">
          {(["socialTwitter", "socialInstagram", "socialFacebook", "socialLinkedIn", "socialYouTube"] as const).map((key) => {
            const labels: Record<string, string> = {
              socialTwitter: "Twitter / X URL",
              socialInstagram: "Instagram URL",
              socialFacebook: "Facebook URL",
              socialLinkedIn: "LinkedIn URL",
              socialYouTube: "YouTube URL",
            };
            return (
              <Field key={key} label={labels[key]} id={key}>
                <Input
                  id={key}
                  type="url"
                  placeholder="https://..."
                  value={str(form[key])}
                  onChange={(e) => set(key, e.target.value || null)}
                />
              </Field>
            );
          })}
        </div>
      )}

      {/* Operational */}
      {tab === "operational" && (
        <div className="space-y-4">
          <ToggleField
            label="Maintenance Mode"
            hint="When enabled, public pages show a maintenance notice"
            checked={form.maintenanceMode}
            onChange={(v) => set("maintenanceMode", v)}
          />
          {form.maintenanceMode && (
            <Field label="Maintenance Message" id="maintenanceMessage">
              <Textarea
                id="maintenanceMessage"
                rows={2}
                placeholder="We'll be back shortly. Thanks for your patience."
                value={str(form.maintenanceMessage)}
                onChange={(e) => set("maintenanceMessage", e.target.value || null)}
              />
            </Field>
          )}
          <Field label="Introduction Expiry Days" id="introductionExpiryDays" hint="Number of days before an open introduction expires (7–90)">
            <Input
              id="introductionExpiryDays"
              type="number"
              min={7}
              max={90}
              value={form.introductionExpiryDays}
              onChange={(e) => set("introductionExpiryDays", parseInt(e.target.value, 10) || 30)}
            />
          </Field>
        </div>
      )}

      <div className="pt-2 border-t flex justify-end">
        <Button variant="brand" onClick={save} disabled={saving}>
          {saving ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Saving…</> : <><Save className="h-4 w-4 mr-2" />Save Settings</>}
        </Button>
      </div>
    </div>
  );
}

function Field({ label, id, hint, children }: { label: string; id: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

function ToggleField({ label, hint, checked, onChange }: { label: string; hint?: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-center justify-between gap-4 py-1">
      <div>
        <p className="text-sm font-medium">{label}</p>
        {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
      </div>
      <Switch checked={checked} onCheckedChange={onChange} />
    </div>
  );
}
