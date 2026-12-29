import { db } from "@/lib/db";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Heart } from "lucide-react";

type Props = { params: Promise<{ shareToken: string }> };

const FIELD_LABELS: Record<string, string> = {
  displayName: "Full Name",
  dateOfBirth: "Date of Birth",
  gender: "Gender",
  heightCm: "Height (cm)",
  complexion: "Complexion",
  maritalStatus: "Marital Status",
  currentCity: "Current City",
  currentState: "Current State",
  nativePlace: "Native Place",
  religion: "Religion",
  caste: "Caste",
  motherTongue: "Mother Tongue",
  languages: "Languages",
  highestEducation: "Education",
  educationField: "Field of Study",
  occupation: "Occupation",
  annualIncome: "Annual Income",
  fatherName: "Father's Name",
  fatherOccupation: "Father's Occupation",
  motherName: "Mother's Name",
  motherOccupation: "Mother's Occupation",
  siblings: "Siblings",
  familyType: "Family Type",
  familyStatus: "Family Status",
  diet: "Diet",
  aboutMe: "About Me",
};

export default async function PublicBiodataPage({ params }: Props) {
  const { shareToken } = await params;

  const exported = await db.biodataExport.findUnique({
    where: { shareToken },
    include: {
      template: true,
      profile: {
        include: {
          owner: { select: { name: true } },
          fieldVisibilities: true,
        },
      },
    },
  });

  if (!exported) notFound();
  if (exported.shareExpiry && exported.shareExpiry < new Date()) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="text-center">
          <p className="text-xl font-semibold">Link Expired</p>
          <p className="text-muted-foreground text-sm mt-1">This biodata link is no longer valid.</p>
        </div>
      </div>
    );
  }

  const includedFields: string[] = JSON.parse(exported.includedFields);
  const visibilityMap = Object.fromEntries(exported.profile.fieldVisibilities.map((v) => [v.fieldName, v.visibility]));
  const safeFields = includedFields.filter((f) => visibilityMap[f] !== "NOBODY");

  const profileData = exported.profile as Record<string, unknown>;

  const groups = [
    { title: "Personal Details", fields: ["displayName", "dateOfBirth", "gender", "heightCm", "complexion", "maritalStatus"] },
    { title: "Location", fields: ["currentCity", "currentState", "nativePlace"] },
    { title: "Background", fields: ["religion", "caste", "motherTongue", "languages"] },
    { title: "Education & Career", fields: ["highestEducation", "educationField", "occupation", "annualIncome"] },
    { title: "Family", fields: ["fatherName", "fatherOccupation", "motherName", "motherOccupation", "siblings", "familyType", "familyStatus"] },
    { title: "Lifestyle", fields: ["diet", "aboutMe"] },
  ].map((g) => ({
    ...g,
    fields: g.fields.filter((f) => safeFields.includes(f) && profileData[f]),
  })).filter((g) => g.fields.length > 0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-50 to-white p-4 sm:p-8">
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center space-y-1">
          <div className="flex items-center justify-center gap-2 text-brand-500">
            <Heart className="h-5 w-5 fill-current" />
            <span className="font-semibold text-lg">Rishta</span>
          </div>
          <h1 className="text-2xl font-bold">{exported.profile.owner?.name ?? "Biodata"}</h1>
          <Badge variant="outline" className="text-xs">{exported.template.name} Template</Badge>
        </div>

        {groups.map((group) => (
          <Card key={group.title}>
            <CardHeader className="pb-2 pt-4">
              <CardTitle className="text-sm text-muted-foreground uppercase tracking-wide">{group.title}</CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <dl className="space-y-2">
                {group.fields.map((f) => (
                  <div key={f} className="grid grid-cols-2 gap-2 text-sm">
                    <dt className="text-muted-foreground">{FIELD_LABELS[f] ?? f}</dt>
                    <dd className="font-medium">{String(profileData[f] ?? "")}</dd>
                  </div>
                ))}
              </dl>
            </CardContent>
          </Card>
        ))}

        <p className="text-center text-xs text-muted-foreground">
          Shared via Rishta · This biodata is for matrimonial purposes only
        </p>
      </div>
    </div>
  );
}
