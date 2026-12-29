"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { ChevronLeft, Loader2 } from "lucide-react";

const schema = z.object({
  name: z.string().min(3, "Name must be at least 3 characters").max(100),
  description: z.string().max(1000).optional(),
  category: z.string().default("OTHER"),
  privacy: z.enum(["PUBLIC", "PRIVATE", "INVITE_ONLY"]).default("PUBLIC"),
  region: z.string().max(100).optional(),
  guidelines: z.string().max(2000).optional(),
  contactEmail: z.string().email().optional().or(z.literal("")),
  website: z.string().url("Must be a valid URL (https://…)").optional().or(z.literal("")),
});

type FormData = z.infer<typeof schema>;

const CATEGORIES = [
  { value: "CASTE_BASED", label: "Caste / Community" },
  { value: "RELIGION_BASED", label: "Religion" },
  { value: "REGIONAL", label: "Regional / City" },
  { value: "PROFESSIONAL", label: "Professional" },
  { value: "CULTURAL", label: "Cultural" },
  { value: "INTEREST_BASED", label: "Interest-Based" },
  { value: "FAMILY_SOCIAL", label: "Family & Social" },
  { value: "OTHER", label: "Other" },
];

const PRIVACY_OPTIONS = [
  { value: "PUBLIC", label: "Public", description: "Anyone can find and join" },
  { value: "PRIVATE", label: "Private (approval required)", description: "Anyone can find, but joining requires approval" },
  { value: "INVITE_ONLY", label: "Invite Only", description: "Only invited members can join" },
];

export default function CreateCommunityPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [category, setCategory] = useState("OTHER");
  const [privacy, setPrivacy] = useState("PUBLIC");

  const { register, handleSubmit, setValue, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { category: "OTHER", privacy: "PUBLIC" },
  });

  const onSubmit = async (data: FormData) => {
    const res = await fetch("/api/communities", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const result = await res.json();
    if (!res.ok) {
      toast({ title: "Error", description: result.error ?? "Failed to create community.", variant: "destructive" });
      return;
    }
    toast({ title: "Community created!", description: `${data.name} is now live.` });
    router.push(`/dashboard/community/${result.community.id}`);
  };

  return (
    <div className="max-w-xl space-y-6">
      <div>
        <Button variant="ghost" size="sm" asChild>
          <Link href="/dashboard/community"><ChevronLeft className="h-4 w-4 mr-1" />Communities</Link>
        </Button>
      </div>

      <div>
        <h1 className="text-2xl font-bold">Create a Community</h1>
        <p className="text-muted-foreground text-sm mt-1">Build a space for people to connect, share, and find matches.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Community Details</CardTitle>
          <CardDescription>These details help people find and understand your community.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Community Name *</Label>
              <Input id="name" placeholder="e.g. Punjabi Matrimonial — Delhi NCR" {...register("name")} />
              {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea id="description" placeholder="What is this community about? Who is it for?" rows={3} {...register("description")} />
              {errors.description && <p className="text-xs text-destructive">{errors.description.message}</p>}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Category</Label>
                <Select defaultValue="OTHER" onValueChange={(v) => { setCategory(v); setValue("category", v); }}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map((c) => (
                      <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Privacy</Label>
                <Select defaultValue="PUBLIC" onValueChange={(v) => { setPrivacy(v); setValue("privacy", v as "PUBLIC" | "PRIVATE" | "INVITE_ONLY"); }}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {PRIVACY_OPTIONS.map((p) => (
                      <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">
                  {PRIVACY_OPTIONS.find((p) => p.value === privacy)?.description}
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="region">Region / Location <span className="text-muted-foreground">(optional)</span></Label>
              <Input id="region" placeholder="e.g. Delhi, Punjab, Maharashtra" {...register("region")} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="guidelines">Community Guidelines <span className="text-muted-foreground">(optional)</span></Label>
              <Textarea id="guidelines" placeholder="Rules and expectations for members…" rows={3} {...register("guidelines")} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="contactEmail">Contact Email <span className="text-muted-foreground">(optional)</span></Label>
              <Input id="contactEmail" type="email" placeholder="admin@example.com" {...register("contactEmail")} />
              {errors.contactEmail && <p className="text-xs text-destructive">{errors.contactEmail.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="website">Website <span className="text-muted-foreground">(optional)</span></Label>
              <Input id="website" type="url" placeholder="https://…" {...register("website")} />
              {errors.website && <p className="text-xs text-destructive">{errors.website.message}</p>}
            </div>

            <div className="pt-2 flex gap-3">
              <Button type="submit" variant="brand" disabled={isSubmitting} className="flex-1">
                {isSubmitting ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Creating…</> : "Create Community"}
              </Button>
              <Button type="button" variant="outline" asChild>
                <Link href="/dashboard/community">Cancel</Link>
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
