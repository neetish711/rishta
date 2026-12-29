"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { INDIAN_STATES, EDUCATION_LEVELS, OCCUPATION_TYPES } from "@/lib/utils";
import { ChevronLeft, Save, Loader2 } from "lucide-react";
import Link from "next/link";
import type { MatrimonialProfile, MatchPreference } from "@prisma/client";
import { PreferencesClient } from "./preferences-client";

type ProfileWithPreferences = MatrimonialProfile & {
  preferences: MatchPreference | null;
};

interface ProfileEditClientProps {
  profile: ProfileWithPreferences;
}

// ─── Basic Tab ───────────────────────────────────────────────────────────────

function BasicTab({ profile, profileId }: { profile: MatrimonialProfile; profileId: string }) {
  const { toast } = useToast();
  const [saving, setSaving] = useState(false);

  const [displayName, setDisplayName] = useState(profile.displayName ?? "");
  const [maritalStatus, setMaritalStatus] = useState(profile.maritalStatus ?? "NEVER_MARRIED");
  const [heightCm, setHeightCm] = useState(profile.heightCm?.toString() ?? "");
  const [complexion, setComplexion] = useState(profile.complexion ?? "");
  const [bodyType, setBodyType] = useState(profile.bodyType ?? "");
  const [motherTongue, setMotherTongue] = useState(profile.motherTongue ?? "");

  async function handleSave() {
    setSaving(true);
    try {
      const payload: Record<string, unknown> = {
        displayName,
        maritalStatus,
        complexion: complexion || undefined,
        bodyType: bodyType || undefined,
        motherTongue: motherTongue || undefined,
      };
      if (heightCm) payload.heightCm = parseInt(heightCm, 10);

      const res = await fetch(`/api/profiles/${profileId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Failed to save");
      toast({ title: "Basic details saved" });
    } catch (err) {
      toast({
        title: "Error saving basic details",
        description: err instanceof Error ? err.message : "Something went wrong",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Basic Information</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="displayName">Display Name</Label>
          <Input
            id="displayName"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            placeholder="e.g. Priya Sharma"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label>Date of Birth</Label>
            <Input
              type="date"
              value={new Date(profile.dateOfBirth).toISOString().slice(0, 10)}
              disabled
              className="bg-muted cursor-not-allowed"
            />
            <p className="text-xs text-muted-foreground">Date of birth cannot be changed.</p>
          </div>

          <div className="space-y-1.5">
            <Label>Gender</Label>
            <Input
              value={profile.gender}
              disabled
              className="bg-muted cursor-not-allowed"
            />
            <p className="text-xs text-muted-foreground">Gender cannot be changed.</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label>Marital Status</Label>
            <Select value={maritalStatus} onValueChange={(v) => setMaritalStatus(v as typeof maritalStatus)}>
              <SelectTrigger>
                <SelectValue placeholder="Select marital status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="NEVER_MARRIED">Never Married</SelectItem>
                <SelectItem value="DIVORCED">Divorced</SelectItem>
                <SelectItem value="WIDOWED">Widowed</SelectItem>
                <SelectItem value="ANNULLED">Annulled</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="heightCm">Height (cm)</Label>
            <Input
              id="heightCm"
              type="number"
              value={heightCm}
              onChange={(e) => setHeightCm(e.target.value)}
              placeholder="e.g. 165"
              min={100}
              max={250}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label>Complexion</Label>
            <Select value={complexion} onValueChange={setComplexion}>
              <SelectTrigger>
                <SelectValue placeholder="Select complexion" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Fair">Fair</SelectItem>
                <SelectItem value="Wheatish">Wheatish</SelectItem>
                <SelectItem value="Medium">Medium</SelectItem>
                <SelectItem value="Dark">Dark</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label>Body Type</Label>
            <Select value={bodyType} onValueChange={setBodyType}>
              <SelectTrigger>
                <SelectValue placeholder="Select body type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Slim">Slim</SelectItem>
                <SelectItem value="Average">Average</SelectItem>
                <SelectItem value="Athletic">Athletic</SelectItem>
                <SelectItem value="Heavy">Heavy</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="space-y-1.5">
          <Label>Mother Tongue</Label>
          <Select value={motherTongue} onValueChange={setMotherTongue}>
            <SelectTrigger>
              <SelectValue placeholder="Select language" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Hindi">Hindi</SelectItem>
              <SelectItem value="Pahari">Pahari</SelectItem>
              <SelectItem value="Punjabi">Punjabi</SelectItem>
              <SelectItem value="Dogri">Dogri</SelectItem>
              <SelectItem value="Kulvi">Kulvi</SelectItem>
              <SelectItem value="Kangri">Kangri</SelectItem>
              <SelectItem value="Tamil">Tamil</SelectItem>
              <SelectItem value="Telugu">Telugu</SelectItem>
              <SelectItem value="Kannada">Kannada</SelectItem>
              <SelectItem value="Malayalam">Malayalam</SelectItem>
              <SelectItem value="Bengali">Bengali</SelectItem>
              <SelectItem value="Gujarati">Gujarati</SelectItem>
              <SelectItem value="Marathi">Marathi</SelectItem>
              <SelectItem value="Odia">Odia</SelectItem>
              <SelectItem value="Other">Other</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="pt-2 flex justify-end">
          <Button onClick={handleSave} disabled={saving}>
            {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
            Save Basic Details
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

// ─── Location Tab ─────────────────────────────────────────────────────────────

function LocationTab({ profile, profileId }: { profile: MatrimonialProfile; profileId: string }) {
  const { toast } = useToast();
  const [saving, setSaving] = useState(false);

  const [currentCity, setCurrentCity] = useState(profile.currentCity ?? "");
  const [currentState, setCurrentState] = useState(profile.currentState ?? "");
  const [currentCountry, setCurrentCountry] = useState(profile.currentCountry ?? "IN");
  const [nativePlace, setNativePlace] = useState(profile.nativePlace ?? "");
  const [nativeDistrict, setNativeDistrict] = useState(profile.nativeDistrict ?? "");
  const [nativeState, setNativeState] = useState(profile.nativeState ?? "");

  async function handleSave() {
    setSaving(true);
    try {
      const res = await fetch(`/api/profiles/${profileId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentCity: currentCity || undefined,
          currentState: currentState || undefined,
          currentCountry: currentCountry || undefined,
          nativePlace: nativePlace || undefined,
          nativeDistrict: nativeDistrict || undefined,
          nativeState: nativeState || undefined,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Failed to save");
      toast({ title: "Location saved" });
    } catch (err) {
      toast({
        title: "Error saving location",
        description: err instanceof Error ? err.message : "Something went wrong",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Location Details</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="currentCity">Current City</Label>
            <Input
              id="currentCity"
              value={currentCity}
              onChange={(e) => setCurrentCity(e.target.value)}
              placeholder="e.g. Shimla"
            />
          </div>

          <div className="space-y-1.5">
            <Label>Current State</Label>
            <Select value={currentState} onValueChange={setCurrentState}>
              <SelectTrigger>
                <SelectValue placeholder="Select state" />
              </SelectTrigger>
              <SelectContent>
                {INDIAN_STATES.map((s) => (
                  <SelectItem key={s} value={s}>{s}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="currentCountry">Current Country</Label>
          <Input
            id="currentCountry"
            value={currentCountry}
            onChange={(e) => setCurrentCountry(e.target.value)}
            placeholder="e.g. India"
          />
        </div>

        <div className="pt-2 border-t">
          <p className="text-sm font-medium mb-3 text-muted-foreground">Native / Ancestral</p>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="nativePlace">Native Village / Town</Label>
              <Input
                id="nativePlace"
                value={nativePlace}
                onChange={(e) => setNativePlace(e.target.value)}
                placeholder="e.g. Baijnath"
              />
            </div>

            <div className="space-y-1.5">
              <Label>Native District</Label>
              <Input
                value={nativeDistrict}
                onChange={(e) => setNativeDistrict(e.target.value)}
                placeholder="e.g. Kangra"
              />
            </div>
          </div>
          <div className="mt-4 space-y-1.5">
            <Label>Native State</Label>
            <Select value={nativeState} onValueChange={setNativeState}>
              <SelectTrigger>
                <SelectValue placeholder="Select native state" />
              </SelectTrigger>
              <SelectContent>
                {INDIAN_STATES.map((s) => (
                  <SelectItem key={s} value={s}>{s}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="pt-2 flex justify-end">
          <Button onClick={handleSave} disabled={saving}>
            {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
            Save Location
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

// ─── Education Tab ────────────────────────────────────────────────────────────

function EducationTab({ profile, profileId }: { profile: MatrimonialProfile; profileId: string }) {
  const { toast } = useToast();
  const [saving, setSaving] = useState(false);

  const [highestEducation, setHighestEducation] = useState(profile.highestEducation ?? "");
  const [educationField, setEducationField] = useState(profile.educationField ?? "");
  const [occupation, setOccupation] = useState(profile.occupation ?? "");
  const [employerType, setEmployerType] = useState(profile.employerType ?? "");
  const [annualIncome, setAnnualIncome] = useState(profile.annualIncome ?? "");

  async function handleSave() {
    setSaving(true);
    try {
      const res = await fetch(`/api/profiles/${profileId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          highestEducation: highestEducation || undefined,
          educationField: educationField || undefined,
          occupation: occupation || undefined,
          employerType: employerType || undefined,
          annualIncome: annualIncome || undefined,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Failed to save");
      toast({ title: "Education & career saved" });
    } catch (err) {
      toast({
        title: "Error saving education details",
        description: err instanceof Error ? err.message : "Something went wrong",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Education &amp; Career</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label>Highest Education</Label>
            <Select value={highestEducation} onValueChange={setHighestEducation}>
              <SelectTrigger>
                <SelectValue placeholder="Select level" />
              </SelectTrigger>
              <SelectContent>
                {EDUCATION_LEVELS.map((e) => (
                  <SelectItem key={e} value={e}>{e}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="educationField">Field of Study</Label>
            <Input
              id="educationField"
              value={educationField}
              onChange={(e) => setEducationField(e.target.value)}
              placeholder="e.g. Computer Science"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="occupation">Occupation</Label>
            <Input
              id="occupation"
              value={occupation}
              onChange={(e) => setOccupation(e.target.value)}
              placeholder="e.g. Software Engineer"
            />
          </div>

          <div className="space-y-1.5">
            <Label>Employer Type</Label>
            <Select value={employerType} onValueChange={setEmployerType}>
              <SelectTrigger>
                <SelectValue placeholder="Select type" />
              </SelectTrigger>
              <SelectContent>
                {OCCUPATION_TYPES.map((o) => (
                  <SelectItem key={o} value={o}>{o}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="space-y-1.5">
          <Label>Annual Income</Label>
          <Select value={annualIncome} onValueChange={setAnnualIncome}>
            <SelectTrigger>
              <SelectValue placeholder="Select income range" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Below 2 Lakhs">Below ₹2 Lakhs</SelectItem>
              <SelectItem value="2–5 Lakhs">₹2–5 Lakhs</SelectItem>
              <SelectItem value="5–10 Lakhs">₹5–10 Lakhs</SelectItem>
              <SelectItem value="10–20 Lakhs">₹10–20 Lakhs</SelectItem>
              <SelectItem value="20–50 Lakhs">₹20–50 Lakhs</SelectItem>
              <SelectItem value="50 Lakhs+">₹50 Lakhs+</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="pt-2 flex justify-end">
          <Button onClick={handleSave} disabled={saving}>
            {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
            Save Education &amp; Career
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

// ─── Background Tab ───────────────────────────────────────────────────────────

function BackgroundTab({ profile, profileId }: { profile: MatrimonialProfile; profileId: string }) {
  const { toast } = useToast();
  const [saving, setSaving] = useState(false);

  const [religion, setReligion] = useState(profile.religion ?? "");
  const [caste, setCaste] = useState(profile.caste ?? "");
  const [subCaste, setSubCaste] = useState(profile.subCaste ?? "");
  const [gotra, setGotra] = useState(profile.gotra ?? "");
  const [languages, setLanguages] = useState(() => {
    if (!profile.languages) return "";
    try {
      const parsed = JSON.parse(profile.languages);
      return Array.isArray(parsed) ? parsed.join(", ") : profile.languages;
    } catch {
      return profile.languages;
    }
  });

  async function handleSave() {
    setSaving(true);
    try {
      // Convert comma-separated languages back to JSON array
      const languagesArray = languages
        .split(",")
        .map((l) => l.trim())
        .filter(Boolean);

      const res = await fetch(`/api/profiles/${profileId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          religion: religion || undefined,
          caste: caste || undefined,
          subCaste: subCaste || undefined,
          gotra: gotra || undefined,
          languages: languagesArray.length ? JSON.stringify(languagesArray) : undefined,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Failed to save");
      toast({ title: "Background details saved" });
    } catch (err) {
      toast({
        title: "Error saving background details",
        description: err instanceof Error ? err.message : "Something went wrong",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Community &amp; Background</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label>Religion</Label>
            <Select value={religion} onValueChange={setReligion}>
              <SelectTrigger>
                <SelectValue placeholder="Select religion" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Hindu">Hindu</SelectItem>
                <SelectItem value="Sikh">Sikh</SelectItem>
                <SelectItem value="Muslim">Muslim</SelectItem>
                <SelectItem value="Christian">Christian</SelectItem>
                <SelectItem value="Buddhist">Buddhist</SelectItem>
                <SelectItem value="Jain">Jain</SelectItem>
                <SelectItem value="Other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="caste">Caste</Label>
            <Input
              id="caste"
              value={caste}
              onChange={(e) => setCaste(e.target.value)}
              placeholder="e.g. Rajput, Brahmin"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="subCaste">Sub-Caste</Label>
            <Input
              id="subCaste"
              value={subCaste}
              onChange={(e) => setSubCaste(e.target.value)}
              placeholder="e.g. Kashmiri Pandit"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="gotra">Gotra</Label>
            <Input
              id="gotra"
              value={gotra}
              onChange={(e) => setGotra(e.target.value)}
              placeholder="e.g. Atri, Bhardwaj"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="languages">Languages Known</Label>
          <Input
            id="languages"
            value={languages}
            onChange={(e) => setLanguages(e.target.value)}
            placeholder="e.g. Hindi, Pahari, English (comma-separated)"
          />
          <p className="text-xs text-muted-foreground">Enter languages separated by commas.</p>
        </div>

        <div className="pt-2 flex justify-end">
          <Button onClick={handleSave} disabled={saving}>
            {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
            Save Background
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

// ─── Family Tab ───────────────────────────────────────────────────────────────

function FamilyTab({ profile, profileId }: { profile: MatrimonialProfile; profileId: string }) {
  const { toast } = useToast();
  const [saving, setSaving] = useState(false);

  const [familyType, setFamilyType] = useState(profile.familyType ?? "");
  const [familyStatus, setFamilyStatus] = useState(profile.familyStatus ?? "");
  const [fatherOccupation, setFatherOccupation] = useState(profile.fatherOccupation ?? "");
  const [motherOccupation, setMotherOccupation] = useState(profile.motherOccupation ?? "");
  const [siblings, setSiblings] = useState(profile.siblings ?? "");
  const [aboutMe, setAboutMe] = useState(profile.aboutMe ?? "");
  const [partnerPreferences, setPartnerPreferences] = useState(profile.partnerPreferences ?? "");

  async function handleSave() {
    setSaving(true);
    try {
      const res = await fetch(`/api/profiles/${profileId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          familyType: familyType || undefined,
          familyStatus: familyStatus || undefined,
          fatherOccupation: fatherOccupation || undefined,
          motherOccupation: motherOccupation || undefined,
          siblings: siblings || undefined,
          aboutMe: aboutMe || undefined,
          partnerPreferences: partnerPreferences || undefined,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Failed to save");
      toast({ title: "Family details saved" });
    } catch (err) {
      toast({
        title: "Error saving family details",
        description: err instanceof Error ? err.message : "Something went wrong",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Family &amp; About</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label>Family Type</Label>
            <Select value={familyType} onValueChange={setFamilyType}>
              <SelectTrigger>
                <SelectValue placeholder="Select family type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="NUCLEAR">Nuclear</SelectItem>
                <SelectItem value="JOINT">Joint</SelectItem>
                <SelectItem value="EXTENDED">Extended</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label>Family Status</Label>
            <Select value={familyStatus} onValueChange={setFamilyStatus}>
              <SelectTrigger>
                <SelectValue placeholder="Select family status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="LOWER_CLASS">Lower Class</SelectItem>
                <SelectItem value="MIDDLE_CLASS">Middle Class</SelectItem>
                <SelectItem value="UPPER_MIDDLE">Upper Middle Class</SelectItem>
                <SelectItem value="AFFLUENT">Affluent</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="fatherOccupation">Father&apos;s Occupation</Label>
            <Input
              id="fatherOccupation"
              value={fatherOccupation}
              onChange={(e) => setFatherOccupation(e.target.value)}
              placeholder="e.g. Retired Government Officer"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="motherOccupation">Mother&apos;s Occupation</Label>
            <Input
              id="motherOccupation"
              value={motherOccupation}
              onChange={(e) => setMotherOccupation(e.target.value)}
              placeholder="e.g. Homemaker, Teacher"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="siblings">Siblings</Label>
          <Input
            id="siblings"
            value={siblings}
            onChange={(e) => setSiblings(e.target.value)}
            placeholder="e.g. 1 brother, 1 sister"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="aboutMe">About Me</Label>
          <Textarea
            id="aboutMe"
            value={aboutMe}
            onChange={(e) => setAboutMe(e.target.value)}
            placeholder="Tell potential matches about yourself, your interests, and what you're looking for…"
            rows={5}
          />
          <p className="text-xs text-muted-foreground">
            {aboutMe.length} / 2000 characters
          </p>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="partnerPreferences">Partner Preferences</Label>
          <Textarea
            id="partnerPreferences"
            value={partnerPreferences}
            onChange={(e) => setPartnerPreferences(e.target.value)}
            placeholder="Describe what you're looking for in a life partner…"
            rows={4}
          />
        </div>

        <div className="pt-2 flex justify-end">
          <Button onClick={handleSave} disabled={saving}>
            {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
            Save Family &amp; About
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

// ─── Privacy Tab ──────────────────────────────────────────────────────────────

function PrivacyTab({ profile, profileId }: { profile: MatrimonialProfile; profileId: string }) {
  const { toast } = useToast();
  const [saving, setSaving] = useState(false);

  const [profileVisibility, setProfileVisibility] = useState(
    profile.profileVisibility ?? "MEMBERS_ONLY"
  );
  const [hidePhone, setHidePhone] = useState(profile.hidePhone ?? true);
  const [hideEmail, setHideEmail] = useState(profile.hideEmail ?? true);
  const [hideExactLocation, setHideExactLocation] = useState(profile.hideExactLocation ?? true);

  async function handleSave() {
    setSaving(true);
    try {
      const res = await fetch(`/api/profiles/${profileId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          profileVisibility,
          hidePhone,
          hideEmail,
          hideExactLocation,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Failed to save");
      toast({ title: "Privacy settings saved" });
    } catch (err) {
      toast({
        title: "Error saving privacy settings",
        description: err instanceof Error ? err.message : "Something went wrong",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Privacy &amp; Visibility</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-1.5">
          <Label>Profile Visibility</Label>
          <Select value={profileVisibility} onValueChange={setProfileVisibility}>
            <SelectTrigger>
              <SelectValue placeholder="Select visibility" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="PUBLIC">Public — anyone can see your profile</SelectItem>
              <SelectItem value="MEMBERS_ONLY">Members Only — registered users only</SelectItem>
              <SelectItem value="MATCHMAKERS_ONLY">Matchmakers Only — only assigned matchmakers</SelectItem>
              <SelectItem value="PRIVATE">Private — hidden from all searches</SelectItem>
            </SelectContent>
          </Select>
          <p className="text-xs text-muted-foreground">
            Controls who can find your profile in search results.
          </p>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label className="text-sm font-medium">Hide Phone Number</Label>
              <p className="text-xs text-muted-foreground">
                Your phone number will not be shown to other members.
              </p>
            </div>
            <Switch checked={hidePhone} onCheckedChange={setHidePhone} />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label className="text-sm font-medium">Hide Email Address</Label>
              <p className="text-xs text-muted-foreground">
                Your email address will not be shown to other members.
              </p>
            </div>
            <Switch checked={hideEmail} onCheckedChange={setHideEmail} />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label className="text-sm font-medium">Hide Exact Location</Label>
              <p className="text-xs text-muted-foreground">
                Only your state/region will be shown, not your city.
              </p>
            </div>
            <Switch checked={hideExactLocation} onCheckedChange={setHideExactLocation} />
          </div>
        </div>

        <div className="pt-2 flex justify-end">
          <Button onClick={handleSave} disabled={saving}>
            {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
            Save Privacy Settings
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

// ─── Main Client Component ────────────────────────────────────────────────────

export function ProfileEditClient({ profile }: ProfileEditClientProps) {
  const searchParams = useSearchParams();
  const initialTab = searchParams.get("tab") ?? "basic";

  // Validate that the tab value is one we know; default to "basic"
  const validTabs = ["basic", "location", "education", "background", "family", "privacy"];
  const defaultTab = validTabs.includes(initialTab) ? initialTab : "basic";

  const [activeTab, setActiveTab] = useState(defaultTab);

  // If the query param changes (e.g. user navigates back and forward), sync it
  useEffect(() => {
    const tab = searchParams.get("tab") ?? "basic";
    if (validTabs.includes(tab)) setActiveTab(tab);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  return (
    <div className="max-w-3xl space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/dashboard/profile">
            <ChevronLeft className="h-4 w-4 mr-1" />
            Back to Profile
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold">Edit Profile</h1>
          <p className="text-sm text-muted-foreground">
            Update your matrimonial profile details
          </p>
        </div>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="flex flex-wrap h-auto gap-1">
          <TabsTrigger value="basic">Basic</TabsTrigger>
          <TabsTrigger value="location">Location</TabsTrigger>
          <TabsTrigger value="education">Education</TabsTrigger>
          <TabsTrigger value="background">Background</TabsTrigger>
          <TabsTrigger value="family">Family</TabsTrigger>
          <TabsTrigger value="privacy">Privacy</TabsTrigger>
        </TabsList>

        <div className="mt-4">
          <TabsContent value="basic">
            <BasicTab profile={profile} profileId={profile.id} />
          </TabsContent>

          <TabsContent value="location">
            <LocationTab profile={profile} profileId={profile.id} />
          </TabsContent>

          <TabsContent value="education">
            <EducationTab profile={profile} profileId={profile.id} />
          </TabsContent>

          <TabsContent value="background">
            <BackgroundTab profile={profile} profileId={profile.id} />
          </TabsContent>

          <TabsContent value="family">
            <FamilyTab profile={profile} profileId={profile.id} />
          </TabsContent>

          <TabsContent value="privacy">
            <PrivacyTab profile={profile} profileId={profile.id} />
          </TabsContent>
        </div>
      </Tabs>

      {/* Match Preferences section below the tabs */}
      <PreferencesClient
        profileId={profile.id}
        preferences={profile.preferences}
      />
    </div>
  );
}
