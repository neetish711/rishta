"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Plus, Pencil, Trash2, Check, X } from "lucide-react";

type Plan = {
  id: string;
  name: string;
  type: string;
  priceInr: number;
  durationDays: number;
  maxProfiles: number | null;
  maxIntroductions: number | null;
  features: string;
  isActive: boolean;
};

const PLAN_TYPES = [
  "FREE", "INDIVIDUAL_BASIC", "INDIVIDUAL_PREMIUM",
  "MATCHMAKER_BASIC", "MATCHMAKER_PRO", "COMMUNITY_BASIC", "COMMUNITY_PRO",
];

const EMPTY_FORM = {
  name: "", type: "INDIVIDUAL_BASIC" as string, priceInr: 0, durationDays: 30,
  maxProfiles: "", maxIntroductions: "", features: "", isActive: true,
};

export function PlansPanel({ initial }: { initial: Plan[] }) {
  const { toast } = useToast();
  const [plans, setPlans] = useState(initial);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  function set<K extends keyof typeof form>(key: K, value: typeof form[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function startEdit(plan: Plan) {
    setEditing(plan.id);
    setShowForm(true);
    setForm({
      name: plan.name,
      type: plan.type,
      priceInr: plan.priceInr,
      durationDays: plan.durationDays,
      maxProfiles: plan.maxProfiles?.toString() ?? "",
      maxIntroductions: plan.maxIntroductions?.toString() ?? "",
      features: plan.features,
      isActive: plan.isActive,
    });
  }

  function cancelForm() {
    setShowForm(false);
    setEditing(null);
    setForm(EMPTY_FORM);
  }

  async function savePlan() {
    setSaving(true);
    try {
      const payload = {
        name: form.name,
        type: form.type,
        priceInr: Number(form.priceInr),
        durationDays: Number(form.durationDays),
        maxProfiles: form.maxProfiles ? Number(form.maxProfiles) : null,
        maxIntroductions: form.maxIntroductions !== "" ? Number(form.maxIntroductions) : null,
        features: form.features,
        isActive: form.isActive,
      };

      const url = editing ? `/api/admin/plans/${editing}` : "/api/admin/plans";
      const method = editing ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ title: "Error", description: data.error ?? "Failed to save plan", variant: "destructive" });
        return;
      }
      toast({ title: editing ? "Plan updated" : "Plan created" });
      if (editing) {
        setPlans((prev) => prev.map((p) => (p.id === editing ? data.plan : p)));
      } else {
        setPlans((prev) => [...prev, data.plan]);
      }
      cancelForm();
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(plan: Plan) {
    const res = await fetch(`/api/admin/plans/${plan.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !plan.isActive }),
    });
    if (res.ok) {
      const data = await res.json();
      setPlans((prev) => prev.map((p) => (p.id === plan.id ? data.plan : p)));
      toast({ title: plan.isActive ? "Plan deactivated" : "Plan activated" });
    }
  }

  async function deletePlan(plan: Plan) {
    if (!confirm(`Delete "${plan.name}"? This cannot be undone.`)) return;
    const res = await fetch(`/api/admin/plans/${plan.id}`, { method: "DELETE" });
    const data = await res.json();
    if (!res.ok) {
      toast({ title: "Cannot delete", description: data.error, variant: "destructive" });
      return;
    }
    setPlans((prev) => prev.filter((p) => p.id !== plan.id));
    toast({ title: "Plan deleted" });
  }

  const fmt = (n: number) => `₹${(n / 100).toLocaleString("en-IN")}`;

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <p className="text-sm text-muted-foreground">{plans.length} plan{plans.length !== 1 ? "s" : ""} configured</p>
        {!showForm && (
          <Button variant="brand" size="sm" onClick={() => setShowForm(true)}>
            <Plus className="h-4 w-4 mr-1" />Add Plan
          </Button>
        )}
      </div>

      {showForm && (
        <Card className="border-brand-200">
          <CardContent className="p-4 space-y-4">
            <p className="font-medium text-sm">{editing ? "Edit Plan" : "New Plan"}</p>
            <div className="grid sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Name</Label>
                <Input value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="Individual Basic" />
              </div>
              <div className="space-y-1.5">
                <Label>Type</Label>
                <Select value={form.type} onValueChange={(v) => set("type", v)} disabled={!!editing}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {PLAN_TYPES.map((t) => <SelectItem key={t} value={t}>{t.replace(/_/g, " ")}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Price (₹, in paise — e.g. 50000 = ₹500)</Label>
                <Input type="number" min={0} value={form.priceInr} onChange={(e) => set("priceInr", Number(e.target.value))} />
              </div>
              <div className="space-y-1.5">
                <Label>Duration (days)</Label>
                <Input type="number" min={1} value={form.durationDays} onChange={(e) => set("durationDays", Number(e.target.value))} />
              </div>
              <div className="space-y-1.5">
                <Label>Max Profiles <span className="text-muted-foreground">(blank = unlimited)</span></Label>
                <Input type="number" min={1} value={form.maxProfiles} onChange={(e) => set("maxProfiles", e.target.value)} placeholder="—" />
              </div>
              <div className="space-y-1.5">
                <Label>Max Introductions <span className="text-muted-foreground">(blank = unlimited)</span></Label>
                <Input type="number" min={0} value={form.maxIntroductions} onChange={(e) => set("maxIntroductions", e.target.value)} placeholder="—" />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Features (JSON array or plain text list)</Label>
              <Textarea rows={3} value={form.features} onChange={(e) => set("features", e.target.value)} placeholder='["Unlimited shortlists","5 introductions/month"]' />
            </div>
            <div className="flex gap-2">
              <Button variant="brand" size="sm" onClick={savePlan} disabled={saving}>
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4 mr-1" />}
                {editing ? "Update" : "Create"}
              </Button>
              <Button variant="ghost" size="sm" onClick={cancelForm}><X className="h-4 w-4 mr-1" />Cancel</Button>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        {plans.map((plan) => (
          <Card key={plan.id} className={!plan.isActive ? "opacity-60" : ""}>
            <CardContent className="p-4 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-semibold">{plan.name}</p>
                  <p className="text-xs text-muted-foreground">{plan.type.replace(/_/g, " ")}</p>
                </div>
                <Badge variant={plan.isActive ? "success" : "default"} className="text-xs shrink-0">
                  {plan.isActive ? "Active" : "Inactive"}
                </Badge>
              </div>
              <p className="text-lg font-bold">{fmt(plan.priceInr)}</p>
              <p className="text-xs text-muted-foreground">
                {plan.durationDays} days
                {plan.maxIntroductions != null ? ` · ${plan.maxIntroductions} intros` : ""}
              </p>
              <div className="flex gap-1.5 pt-1">
                <Button variant="ghost" size="sm" className="h-7 text-xs" onClick={() => startEdit(plan)}>
                  <Pencil className="h-3.5 w-3.5 mr-1" />Edit
                </Button>
                <Button variant="ghost" size="sm" className="h-7 text-xs" onClick={() => toggleActive(plan)}>
                  {plan.isActive ? "Deactivate" : "Activate"}
                </Button>
                <Button variant="ghost" size="sm" className="h-7 text-xs text-destructive hover:text-destructive" onClick={() => deletePlan(plan)}>
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
