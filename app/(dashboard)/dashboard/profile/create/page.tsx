"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { INDIAN_STATES, HIMACHALI_DISTRICTS, EDUCATION_LEVELS, OCCUPATION_TYPES } from "@/lib/utils";
import { ChevronLeft, ChevronRight, Check } from "lucide-react";

const schema = z.object({
  // Step 1: Basic
  displayName: z.string().min(2, "Name must be at least 2 characters").max(100),
  dateOfBirth: z.string().min(1, "Date of birth is required"),
  gender: z.enum(["MALE", "FEMALE", "OTHER"], { required_error: "Please select gender" }),
  // Step 2: Location
  currentCity: z.string().optional(),
  currentState: z.string().optional(),
  nativePlace: z.string().optional(),
  nativeDistrict: z.string().optional(),
  nativeState: z.string().optional(),
  // Step 3: Background
  religion: z.string().optional(),
  caste: z.string().optional(),
  subCaste: z.string().optional(),
  gotra: z.string().optional(),
  motherTongue: z.string().optional(),
  // Step 4: Education & Career
  highestEducation: z.string().optional(),
  educationField: z.string().optional(),
  occupation: z.string().optional(),
  employerType: z.string().optional(),
  annualIncome: z.string().optional(),
  // Step 5: Appearance & Lifestyle
  heightCm: z.coerce.number().int().min(100).max(250).optional(),
  complexion: z.string().optional(),
  diet: z.string().optional(),
  smoking: z.string().optional(),
  drinking: z.string().optional(),
  // Step 6: About
  aboutMe: z.string().max(2000).optional(),
  familyType: z.string().optional(),
  familyStatus: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

const STEPS = [
  { id: 1, title: "Basic Details", fields: ["displayName", "dateOfBirth", "gender"] },
  { id: 2, title: "Location", fields: ["currentCity", "currentState", "nativePlace", "nativeDistrict", "nativeState"] },
  { id: 3, title: "Background", fields: ["religion", "caste", "subCaste", "gotra", "motherTongue"] },
  { id: 4, title: "Education & Career", fields: ["highestEducation", "educationField", "occupation", "employerType", "annualIncome"] },
  { id: 5, title: "Appearance & Lifestyle", fields: ["heightCm", "complexion", "diet", "smoking", "drinking"] },
  { id: 6, title: "About You", fields: ["aboutMe", "familyType", "familyStatus"] },
];

export default function CreateProfilePage() {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  const { register, handleSubmit, setValue, watch, trigger, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  async function handleNext() {
    const fields = STEPS[step - 1].fields as (keyof FormData)[];
    const valid = await trigger(fields);
    if (valid) setStep((s) => Math.min(STEPS.length, s + 1));
  }

  async function onSubmit(data: FormData) {
    setLoading(true);
    try {
      const res = await fetch("/api/profiles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (!res.ok) {
        if (res.status === 409) {
          toast({ title: "Profile already exists", description: "Redirecting to your profile." });
          router.push("/dashboard/profile");
          return;
        }
        throw new Error(json.error ?? "Failed to create profile");
      }
      toast({ title: "Profile created!", description: "Now publish it to start receiving matches." });
      router.push("/dashboard/profile");
    } catch (err) {
      toast({ title: "Error", description: err instanceof Error ? err.message : "Something went wrong", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }

  const progress = (step / STEPS.length) * 100;

  return (
    <div className="max-w-2xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Create Your Profile</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Step {step} of {STEPS.length}: {STEPS[step - 1].title}
        </p>
        <Progress value={progress} className="mt-3 h-2" />
      </div>

      <form onSubmit={handleSubmit(onSubmit)}>
        {step === 1 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Basic Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="displayName">Display Name *</Label>
                <Input id="displayName" {...register("displayName")} placeholder="e.g. Priya Sharma" />
                {errors.displayName && <p className="text-xs text-destructive">{errors.displayName.message}</p>}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="dateOfBirth">Date of Birth *</Label>
                <Input id="dateOfBirth" type="date" {...register("dateOfBirth")} />
                {errors.dateOfBirth && <p className="text-xs text-destructive">{errors.dateOfBirth.message}</p>}
              </div>
              <div className="space-y-1.5">
                <Label>Gender *</Label>
                <Select onValueChange={(v) => setValue("gender", v as "MALE" | "FEMALE" | "OTHER")}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select gender" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="MALE">Male</SelectItem>
                    <SelectItem value="FEMALE">Female</SelectItem>
                    <SelectItem value="OTHER">Other</SelectItem>
                  </SelectContent>
                </Select>
                {errors.gender && <p className="text-xs text-destructive">{errors.gender.message}</p>}
              </div>
            </CardContent>
          </Card>
        )}

        {step === 2 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Location</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label>Current City</Label>
                  <Input {...register("currentCity")} placeholder="e.g. Shimla" />
                </div>
                <div className="space-y-1.5">
                  <Label>Current State</Label>
                  <Select onValueChange={(v) => setValue("currentState", v)}>
                    <SelectTrigger><SelectValue placeholder="Select state" /></SelectTrigger>
                    <SelectContent>
                      {INDIAN_STATES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label>Native Village / Town</Label>
                  <Input {...register("nativePlace")} placeholder="e.g. Baijnath" />
                </div>
                <div className="space-y-1.5">
                  <Label>Native District</Label>
                  <Select onValueChange={(v) => setValue("nativeDistrict", v)}>
                    <SelectTrigger><SelectValue placeholder="Select district" /></SelectTrigger>
                    <SelectContent>
                      {HIMACHALI_DISTRICTS.map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-1.5">
                <Label>Native State</Label>
                <Select onValueChange={(v) => setValue("nativeState", v)}>
                  <SelectTrigger><SelectValue placeholder="Select state" /></SelectTrigger>
                  <SelectContent>
                    {INDIAN_STATES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>
        )}

        {step === 3 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Background</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label>Religion</Label>
                  <Select onValueChange={(v) => setValue("religion", v)}>
                    <SelectTrigger><SelectValue placeholder="Select religion" /></SelectTrigger>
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
                  <Label>Mother Tongue</Label>
                  <Select onValueChange={(v) => setValue("motherTongue", v)}>
                    <SelectTrigger><SelectValue placeholder="Select language" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Hindi">Hindi</SelectItem>
                      <SelectItem value="Pahari">Pahari</SelectItem>
                      <SelectItem value="Punjabi">Punjabi</SelectItem>
                      <SelectItem value="Dogri">Dogri</SelectItem>
                      <SelectItem value="Kulvi">Kulvi</SelectItem>
                      <SelectItem value="Kangri">Kangri</SelectItem>
                      <SelectItem value="Other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label>Caste</Label>
                  <Input {...register("caste")} placeholder="e.g. Rajput, Brahmin" />
                </div>
                <div className="space-y-1.5">
                  <Label>Subcaste</Label>
                  <Input {...register("subCaste")} placeholder="e.g. Kashmiri Pandit" />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label>Gotra</Label>
                <Input {...register("gotra")} placeholder="e.g. Atri, Bhardwaj" />
              </div>
            </CardContent>
          </Card>
        )}

        {step === 4 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Education &amp; Career</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label>Highest Education</Label>
                  <Select onValueChange={(v) => setValue("highestEducation", v)}>
                    <SelectTrigger><SelectValue placeholder="Select level" /></SelectTrigger>
                    <SelectContent>
                      {EDUCATION_LEVELS.map((e) => <SelectItem key={e} value={e}>{e}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Field of Study</Label>
                  <Input {...register("educationField")} placeholder="e.g. Computer Science" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label>Occupation Type</Label>
                  <Select onValueChange={(v) => setValue("occupation", v)}>
                    <SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger>
                    <SelectContent>
                      {OCCUPATION_TYPES.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Employer / Organisation</Label>
                  <Input {...register("employerType")} placeholder="e.g. TCS, AIIMS, State Govt." />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label>Annual Income</Label>
                <Select onValueChange={(v) => setValue("annualIncome", v)}>
                  <SelectTrigger><SelectValue placeholder="Select range" /></SelectTrigger>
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
            </CardContent>
          </Card>
        )}

        {step === 5 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Appearance &amp; Lifestyle</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label>Height (cm)</Label>
                  <Input type="number" {...register("heightCm")} placeholder="e.g. 165" min="100" max="250" />
                </div>
                <div className="space-y-1.5">
                  <Label>Complexion</Label>
                  <Select onValueChange={(v) => setValue("complexion", v)}>
                    <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Fair">Fair</SelectItem>
                      <SelectItem value="Wheatish">Wheatish</SelectItem>
                      <SelectItem value="Medium">Medium</SelectItem>
                      <SelectItem value="Dark">Dark</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <Label>Diet</Label>
                  <Select onValueChange={(v) => setValue("diet", v)}>
                    <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                    <SelectContent>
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
                  <Select onValueChange={(v) => setValue("smoking", v)}>
                    <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="No">No</SelectItem>
                      <SelectItem value="Occasionally">Occasionally</SelectItem>
                      <SelectItem value="Yes">Yes</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Drinking</Label>
                  <Select onValueChange={(v) => setValue("drinking", v)}>
                    <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="No">No</SelectItem>
                      <SelectItem value="Occasionally">Occasionally</SelectItem>
                      <SelectItem value="Yes">Yes</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {step === 6 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">About You</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="aboutMe">About Me</Label>
                <Textarea
                  id="aboutMe"
                  {...register("aboutMe")}
                  placeholder="Tell potential matches about yourself, your interests, and what you're looking for…"
                  rows={5}
                />
                <p className="text-xs text-muted-foreground">Max 2000 characters</p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label>Family Type</Label>
                  <Select onValueChange={(v) => setValue("familyType", v)}>
                    <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Nuclear">Nuclear</SelectItem>
                      <SelectItem value="Joint">Joint</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Family Status</Label>
                  <Select onValueChange={(v) => setValue("familyStatus", v)}>
                    <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Middle Class">Middle Class</SelectItem>
                      <SelectItem value="Upper Middle Class">Upper Middle Class</SelectItem>
                      <SelectItem value="Rich / Affluent">Rich / Affluent</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Navigation */}
        <div className="flex items-center justify-between mt-6">
          <Button
            type="button"
            variant="outline"
            onClick={() => setStep((s) => Math.max(1, s - 1))}
            disabled={step === 1}
          >
            <ChevronLeft className="h-4 w-4 mr-1" /> Back
          </Button>
          <div className="flex gap-1">
            {STEPS.map((s) => (
              <div
                key={s.id}
                className={`h-2 w-2 rounded-full transition-colors ${s.id <= step ? "bg-brand-600" : "bg-muted"}`}
              />
            ))}
          </div>
          {step < STEPS.length ? (
            <Button type="button" variant="brand" onClick={handleNext}>
              Next <ChevronRight className="h-4 w-4 ml-1" />
            </Button>
          ) : (
            <Button type="submit" variant="brand" disabled={loading}>
              {loading ? "Creating…" : <><Check className="h-4 w-4 mr-1" /> Create Profile</>}
            </Button>
          )}
        </div>
      </form>
    </div>
  );
}
