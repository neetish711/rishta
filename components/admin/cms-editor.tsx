"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Save, Eye, EyeOff } from "lucide-react";

type PageData = {
  slug: string;
  title: string;
  body: string;
  metaTitle: string;
  metaDesc: string;
  isPublished: boolean;
};

export function CmsEditor({
  initial,
  mode,
}: {
  initial: Partial<PageData> & { slug?: string };
  mode: "create" | "edit";
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [form, setForm] = useState<PageData>({
    slug: initial.slug ?? "",
    title: initial.title ?? "",
    body: initial.body ?? "",
    metaTitle: initial.metaTitle ?? "",
    metaDesc: initial.metaDesc ?? "",
    isPublished: initial.isPublished ?? true,
  });
  const [saving, setSaving] = useState(false);
  const [preview, setPreview] = useState(false);

  function set<K extends keyof PageData>(key: K, value: PageData[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function save() {
    if (!form.title.trim() || !form.body.trim()) {
      toast({ title: "Required fields", description: "Title and body are required.", variant: "destructive" });
      return;
    }
    setSaving(true);
    try {
      const url = mode === "create"
        ? "/api/admin/site-content"
        : `/api/admin/site-content/${initial.slug}`;
      const method = mode === "create" ? "POST" : "PATCH";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ title: "Error", description: data.error ?? "Failed to save page", variant: "destructive" });
        return;
      }
      toast({ title: "Saved", description: `Page "${form.title}" saved successfully.` });
      if (mode === "create") router.push(`/dashboard/admin/cms/${data.page.slug}`);
      else router.refresh();
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="grid sm:grid-cols-2 gap-4">
        {mode === "create" && (
          <div className="space-y-1.5">
            <Label htmlFor="slug">Slug <span className="text-muted-foreground text-xs">(URL path, e.g. "about")</span></Label>
            <Input
              id="slug"
              value={form.slug}
              onChange={(e) => set("slug", e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"))}
              placeholder="page-slug"
            />
          </div>
        )}
        <div className="space-y-1.5">
          <Label htmlFor="title">Page Title</Label>
          <Input id="title" value={form.title} onChange={(e) => set("title", e.target.value)} placeholder="About Us" />
        </div>
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <Label htmlFor="body">Page Content (HTML)</Label>
          <Button variant="ghost" size="sm" className="h-7 text-xs gap-1" onClick={() => setPreview(!preview)}>
            {preview ? <><EyeOff className="h-3.5 w-3.5" />Edit</> : <><Eye className="h-3.5 w-3.5" />Preview</>}
          </Button>
        </div>
        {preview ? (
          <div
            className="min-h-64 border rounded-md p-4 prose prose-sm max-w-none bg-muted/20 overflow-auto"
            dangerouslySetInnerHTML={{ __html: form.body }}
          />
        ) : (
          <Textarea
            id="body"
            rows={18}
            className="font-mono text-xs"
            value={form.body}
            onChange={(e) => set("body", e.target.value)}
            placeholder="<h2>Our Mission</h2><p>Content goes here…</p>"
          />
        )}
        <p className="text-xs text-muted-foreground">
          Supports HTML. Use standard tags: h2, h3, p, ul, li, strong, em, a.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="metaTitle">Meta Title <span className="text-muted-foreground text-xs">(optional)</span></Label>
          <Input id="metaTitle" value={form.metaTitle} onChange={(e) => set("metaTitle", e.target.value)} placeholder="Leave blank to use page title" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="metaDesc">Meta Description <span className="text-muted-foreground text-xs">(optional)</span></Label>
          <Input id="metaDesc" value={form.metaDesc} onChange={(e) => set("metaDesc", e.target.value)} placeholder="Short description for search engines" />
        </div>
      </div>

      <div className="flex items-center justify-between py-1">
        <div>
          <p className="text-sm font-medium">Published</p>
          <p className="text-xs text-muted-foreground">Unpublished pages are not visible to the public</p>
        </div>
        <Switch checked={form.isPublished} onCheckedChange={(v) => set("isPublished", v)} />
      </div>

      <div className="pt-2 border-t flex justify-end">
        <Button variant="brand" onClick={save} disabled={saving}>
          {saving ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Saving…</> : <><Save className="h-4 w-4 mr-2" />Save Page</>}
        </Button>
      </div>
    </div>
  );
}
