"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { INDIAN_STATES } from "@/lib/utils";
import { Save, Loader2, X, Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { MatchPreference } from "@prisma/client";

interface PreferencesClientProps {
  profileId: string;
  preferences: MatchPreference | null;
}

function parseJsonArray(value: string | null | undefined): string[] {
  if (!value) return [];
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function PreferencesClient({ profileId, preferences }: PreferencesClientProps) {
  const { toast } = useToast();
  const [saving, setSaving] = useState(false);

  const [ageMin, setAgeMin] = useState(preferences?.ageMin?.toString() ?? "");
  const [ageMax, setAgeMax] = useState(preferences?.ageMax?.toString() ?? "");
  const [heightMinCm, setHeightMinCm] = useState(preferences?.heightMinCm?.toString() ?? "");
  const [heightMaxCm, setHeightMaxCm] = useState(preferences?.heightMaxCm?.toString() ?? "");
  const [diet, setDiet] = useState(preferences?.diet ?? "");
  const [smoking, setSmoking] = useState(preferences?.smoking ?? "");
  const [drinking, setDrinking] = useState(preferences?.drinking ?? "");
  const [education, setEducation] = useState(preferences?.education ?? "");

  // locations: array of states
  const [locations, setLocations] = useState<string[]>(parseJsonArray(preferences?.locations));
  const [locationInput, setLocationInput] = useState("");

  // maritalStatus: array of accepted statuses
  const [maritalStatuses, setMaritalStatuses] = useState<string[]>(
    parseJsonArray(preferences?.maritalStatus)
  );

  function addLocation(state: string) {
    if (state && !locations.includes(state)) {
      setLocations((prev) => [...prev, state]);
    }
    setLocationInput("");
  }

  function removeLocation(state: string) {
    setLocations((prev) => prev.filter((l) => l !== state));
  }

  function toggleMaritalStatus(status: string) {
    setMaritalStatuses((prev) =>
      prev.includes(status) ? prev.filter((s) => s !== status) : [...prev, status]
    );
  }

  async function handleSave() {
    setSaving(true);
    try {
      const payload: Record<string, unknown> = {
        locations,
        maritalStatus: maritalStatuses,
        diet: diet || undefined,
        smoking: smoking || undefined,
        drinking: drinking || undefined,
        education: education || undefined,
      };

      if (ageMin) payload.ageMin = parseInt(ageMin, 10);
      if (ageMax) payload.ageMax = parseInt(ageMax, 10);
      if (heightMinCm) payload.heightMinCm = parseInt(heightMinCm, 10);
      if (heightMaxCm) payload.heightMaxCm = parseInt(heightMaxCm, 10);

      const res = await fetch(`/api/profiles/${profileId}/preferences`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Failed to save preferences");
      toast({ title: "Match preferences saved" });
    } catch (err) {
      toast({
        title: "Error saving preferences",
        description: err instanceof Error ? err.message : "Something went wrong",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  }

  const allMaritalStatuses = [
    { value: "NEVER_MARRIED", label: "Never Married" },
    { value: "DIVORCED", label: "Divorced" },
    { value: "WIDOWED", label: "Widowed" },
    { value: "ANNULLED", label: "Annulled" },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Match Preferences</CardTitle>
        <p className="text-sm text-muted-foreground">
          Help us find better matches by telling us what you&apos;re looking for.
        </p>
      </CardHeader>
      <CardContent className="space-y-5">
        {/* Age range */}
        <div>
          <Label className="mb-2 block">Partner Age Range</Label>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="ageMin" className="text-xs text-muted-foreground">Minimum Age</Label>
              <Input
                id="ageMin"
                type="number"
                value={ageMin}
                onChange={(e) => setAgeMin(e.target.value)}
                placeholder="e.g. 24"
                min={18}
                max={99}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="ageMax" className="text-xs text-muted-foreground">Maximum Age</Label>
              <Input
                id="ageMax"
                type="number"
                value={ageMax}
                onChange={(e) => setAgeMax(e.target.value)}
                placeholder="e.g. 32"
                min={18}
                max={99}
              />
            </div>
          </div>
        </div>

        {/* Height range */}
        <div>
          <Label className="mb-2 block">Partner Height Range (cm)</Label>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="heightMinCm" className="text-xs text-muted-foreground">Minimum Height</Label>
              <Input
                id="heightMinCm"
                type="number"
                value={heightMinCm}
                onChange={(e) => setHeightMinCm(e.target.value)}
                placeholder="e.g. 155"
                min={100}
                max={250}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="heightMaxCm" className="text-xs text-muted-foreground">Maximum Height</Label>
              <Input
                id="heightMaxCm"
                type="number"
                value={heightMaxCm}
                onChange={(e) => setHeightMaxCm(e.target.value)}
                placeholder="e.g. 185"
                min={100}
                max={250}
              />
            </div>
          </div>
        </div>

        {/* Preferred locations */}
        <div>
          <Label className="mb-2 block">Preferred Locations</Label>
          <div className="flex gap-2">
            <Select value={locationInput} onValueChange={setLocationInput}>
              <SelectTrigger className="flex-1">
                <SelectValue placeholder="Select a state to add" />
              </SelectTrigger>
              <SelectContent>
                {INDIAN_STATES.filter((s) => !locations.includes(s)).map((s) => (
                  <SelectItem key={s} value={s}>{s}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={() => addLocation(locationInput)}
              disabled={!locationInput}
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>
          {locations.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-2">
              {locations.map((loc) => (
                <Badge key={loc} variant="secondary" className="gap-1 pr-1">
                  {loc}
                  <button
                    type="button"
                    onClick={() => removeLocation(loc)}
                    className="ml-1 hover:text-destructive"
                    aria-label={`Remove ${loc}`}
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              ))}
            </div>
          )}
        </div>

        {/* Marital status */}
        <div>
          <Label className="mb-2 block">Acceptable Marital Status</Label>
          <div className="flex flex-wrap gap-2">
            {allMaritalStatuses.map(({ value, label }) => (
              <button
                key={value}
                type="button"
                onClick={() => toggleMaritalStatus(value)}
                className={`px-3 py-1.5 rounded-full border text-sm transition-colors ${
                  maritalStatuses.includes(value)
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-background border-input hover:bg-muted"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            Click to toggle. Leave all unselected to accept any.
          </p>
        </div>

        {/* Diet preference */}
        <div className="grid grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <Label>Diet Preference</Label>
            <Select value={diet} onValueChange={setDiet}>
              <SelectTrigger>
                <SelectValue placeholder="Any" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">Any</SelectItem>
                <SelectItem value="Vegetarian">Vegetarian</SelectItem>
                <SelectItem value="Non-Vegetarian">Non-Vegetarian</SelectItem>
                <SelectItem value="Eggetarian">Eggetarian</SelectItem>
                <SelectItem value="Jain">Jain</SelectItem>
                <SelectItem value="Vegan">Vegan</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label>Smoking</Label>
            <Select value={smoking} onValueChange={setSmoking}>
              <SelectTrigger>
                <SelectValue placeholder="Doesn't Matter" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">Doesn&apos;t Matter</SelectItem>
                <SelectItem value="NO">Must Not Smoke</SelectItem>
                <SelectItem value="DOESNT_MATTER">Doesn&apos;t Matter</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label>Drinking</Label>
            <Select value={drinking} onValueChange={setDrinking}>
              <SelectTrigger>
                <SelectValue placeholder="Doesn't Matter" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">Doesn&apos;t Matter</SelectItem>
                <SelectItem value="NO">Must Not Drink</SelectItem>
                <SelectItem value="DOESNT_MATTER">Doesn&apos;t Matter</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Education preference */}
        <div className="space-y-1.5">
          <Label>Minimum Education</Label>
          <Select value={education} onValueChange={setEducation}>
            <SelectTrigger className="max-w-sm">
              <SelectValue placeholder="Any level" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">Any Level</SelectItem>
              <SelectItem value="10th / SSC">10th / SSC</SelectItem>
              <SelectItem value="12th / HSC">12th / HSC</SelectItem>
              <SelectItem value="Diploma">Diploma</SelectItem>
              <SelectItem value="Bachelor's Degree">Bachelor&apos;s Degree</SelectItem>
              <SelectItem value="Master's Degree">Master&apos;s Degree</SelectItem>
              <SelectItem value="MBA / PGDM">MBA / PGDM</SelectItem>
              <SelectItem value="PhD / Doctorate">PhD / Doctorate</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="pt-2 flex justify-end">
          <Button onClick={handleSave} disabled={saving}>
            {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
            Save Preferences
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
