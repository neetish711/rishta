"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { Loader2, FileText, CheckSquare, Square } from "lucide-react";

type Profile = { id: string; displayName: string };
type Template = { id: string; code: string; name: string; description: string | null; previewUrl: string | null };

const FIELD_GROUPS = [
  {
    label: "Personal",
    fields: [
      { key: "displayName", label: "Full Name" },
      { key: "dateOfBirth", label: "Date of Birth" },
      { key: "gender", label: "Gender" },
      { key: "heightCm", label: "Height" },
      { key: "complexion", label: "Complexion" },
      { key: "maritalStatus", label: "Marital Status" },
    ],
  },
  {
    label: "Location",
    fields: [
      { key: "currentCity", label: "Current City" },
      { key: "currentState", label: "Current State" },
      { key: "nativePlace", label: "Native Place" },
    ],
  },
  {
    label: "Background",
    fields: [
      { key: "religion", label: "Religion" },
      { key: "caste", label: "Caste" },
      { key: "motherTongue", label: "Mother Tongue" },
      { key: "languages", label: "Languages" },
    ],
  },
  {
    label: "Education & Career",
    fields: [
      { key: "highestEducation", label: "Education" },
      { key: "educationField", label: "Field of Study" },
      { key: "occupation", label: "Occupation" },
      { key: "annualIncome", label: "Annual Income" },
    ],
  },
  {
    label: "Family",
    fields: [
      { key: "fatherName", label: "Father's Name" },
      { key: "fatherOccupation", label: "Father's Occupation" },
      { key: "motherName", label: "Mother's Name" },
      { key: "motherOccupation", label: "Mother's Occupation" },
      { key: "siblings", label: "Siblings" },
      { key: "familyType", label: "Family Type" },
      { key: "familyStatus", label: "Family Status" },
    ],
  },
  {
    label: "Lifestyle",
    fields: [
      { key: "diet", label: "Diet" },
      { key: "aboutMe", label: "About Me" },
    ],
  },
];

const DEFAULT_FIELDS = ["displayName", "dateOfBirth", "heightCm", "religion", "caste", "highestEducation", "occupation", "fatherName", "motherName", "familyType", "diet", "aboutMe"];

const TEMPLATE_STYLE: Record<string, { bg: string; accent: string }> = {
  TRADITIONAL: { bg: "bg-amber-50", accent: "border-amber-400" },
  MODERN: { bg: "bg-sky-50", accent: "border-sky-400" },
  MINIMAL: { bg: "bg-gray-50", accent: "border-gray-400" },
  PREMIUM: { bg: "bg-purple-50", accent: "border-purple-400" },
  FAMILY_ORIENTED: { bg: "bg-green-50", accent: "border-green-400" },
  PROFESSIONAL: { bg: "bg-blue-50", accent: "border-blue-400" },
};

export function BiodataBuilder({ profiles, templates }: { profiles: Profile[]; templates: Template[] }) {
  const router = useRouter();
  const { toast } = useToast();
  const [profileId, setProfileId] = useState(profiles[0]?.id ?? "");
  const [templateId, setTemplateId] = useState(templates[0]?.id ?? "");
  const [includedFields, setIncludedFields] = useState<Set<string>>(new Set(DEFAULT_FIELDS));
  const [shareable, setShareable] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const toggleField = (key: string) => {
    setIncludedFields((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const selectedTemplate = templates.find((t) => t.id === templateId);
  const style = selectedTemplate ? TEMPLATE_STYLE[selectedTemplate.code] : undefined;

  const generate = async () => {
    if (includedFields.size === 0) {
      toast({ title: "Select at least one field", variant: "destructive" });
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/biodata", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profileId, templateId, includedFields: Array.from(includedFields), shareable }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ title: "Error", description: data.error, variant: "destructive" });
        return;
      }
      toast({ title: "Biodata created!", description: shareable ? "A shareable link has been generated." : "Your biodata export is ready." });
      router.push(`/dashboard/biodata/${data.export.id}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Profile + template selection */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">1. Choose Profile & Template</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {profiles.length > 1 && (
            <div className="space-y-2">
              <Label>Profile</Label>
              <Select value={profileId} onValueChange={setProfileId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select profile" />
                </SelectTrigger>
                <SelectContent>
                  {profiles.map((p) => (
                    <SelectItem key={p.id} value={p.id}>{p.displayName}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="space-y-2">
            <Label>Template</Label>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {templates.map((t) => {
                const ts = TEMPLATE_STYLE[t.code];
                return (
                  <button
                    key={t.id}
                    onClick={() => setTemplateId(t.id)}
                    className={`p-3 rounded-lg border-2 text-left transition-all ${
                      templateId === t.id ? `${ts?.bg ?? ""} ${ts?.accent ?? "border-primary"}` : "border-border hover:border-primary/40"
                    }`}
                  >
                    <p className="font-medium text-sm">{t.name}</p>
                    {t.description && <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{t.description}</p>}
                  </button>
                );
              })}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Field selection */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">2. Choose Fields to Include</CardTitle>
          <CardDescription className="text-xs">{includedFields.size} fields selected</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {FIELD_GROUPS.map((group) => (
            <div key={group.label}>
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">{group.label}</p>
              <div className="grid grid-cols-2 gap-1.5">
                {group.fields.map((f) => {
                  const checked = includedFields.has(f.key);
                  return (
                    <button
                      key={f.key}
                      onClick={() => toggleField(f.key)}
                      className={`flex items-center gap-2 px-2.5 py-1.5 rounded-md text-sm text-left transition-colors ${
                        checked ? "bg-primary/10 text-primary" : "hover:bg-muted text-muted-foreground"
                      }`}
                    >
                      {checked ? <CheckSquare className="h-3.5 w-3.5 shrink-0" /> : <Square className="h-3.5 w-3.5 shrink-0" />}
                      {f.label}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Options */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">3. Options</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Generate shareable link</p>
              <p className="text-xs text-muted-foreground">Anyone with the link can view this biodata (expires in 30 days)</p>
            </div>
            <Switch checked={shareable} onCheckedChange={setShareable} />
          </div>
        </CardContent>
      </Card>

      <Button variant="brand" onClick={generate} disabled={submitting || includedFields.size === 0} className="w-full">
        {submitting
          ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Generating…</>
          : <><FileText className="h-4 w-4 mr-2" /> Generate Biodata</>}
      </Button>
    </div>
  );
}
