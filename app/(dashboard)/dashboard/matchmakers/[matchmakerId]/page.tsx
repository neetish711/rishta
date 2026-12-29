"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { ChevronLeft, Star, MapPin, CheckCircle2, Users, Briefcase, Loader2, Send } from "lucide-react";

type ServiceArea = { state: string | null; city: string | null; district: string | null; country: string };
type Service = { id: string; title: string; description: string | null; priceInr: number; durationDays: number | null };
type Review = { id: string; rating: number; review: string | null; createdAt: string; customer: { name: string | null; image: string | null } };
type Matchmaker = {
  id: string;
  displayName: string;
  businessName: string | null;
  bio: string | null;
  photoUrl: string | null;
  isVerified: boolean;
  averageRating: number | null;
  totalReviews: number;
  totalCompletedRequests: number;
  languages: string | null;
  experience: string | null;
  yearsOfExperience: number | null;
  website: string | null;
  serviceAreasList: ServiceArea[];
  services: Service[];
  reviews: Review[];
  kycDocuments: { type: string }[];
};

export default function MatchmakerProfilePage() {
  const params = useParams<{ matchmakerId: string }>();
  const router = useRouter();
  const { toast } = useToast();
  const [matchmaker, setMatchmaker] = useState<Matchmaker | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedService, setSelectedService] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetch(`/api/matchmakers/${params.matchmakerId}`)
      .then((r) => r.json())
      .then((d) => setMatchmaker(d.matchmaker))
      .catch(() => router.push("/dashboard/matchmakers"))
      .finally(() => setLoading(false));
  }, [params.matchmakerId, router]);

  const sendRequest = async () => {
    setSubmitting(true);
    try {
      const res = await fetch("/api/matchmaking-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          matchmakerId: params.matchmakerId,
          serviceId: selectedService || undefined,
          message: message.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ title: "Error", description: data.error, variant: "destructive" });
        return;
      }
      toast({ title: "Request sent!", description: "The matchmaker will review your request shortly." });
      router.push("/dashboard/matchmaking-requests");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return (
    <div className="flex justify-center items-center min-h-48">
      <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
    </div>
  );

  if (!matchmaker) return null;

  const locationParts = matchmaker.serviceAreasList
    .flatMap((a) => [a.city, a.state].filter(Boolean))
    .filter((v, i, arr) => arr.indexOf(v) === i);

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <Button variant="ghost" size="sm" asChild>
          <Link href="/dashboard/matchmakers"><ChevronLeft className="h-4 w-4 mr-1" />Matchmakers</Link>
        </Button>
      </div>

      {/* Header */}
      <div className="flex items-start gap-4">
        <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center text-2xl font-bold shrink-0">
          {matchmaker.photoUrl ? (
            <img src={matchmaker.photoUrl} alt={matchmaker.displayName} className="h-16 w-16 rounded-full object-cover" />
          ) : matchmaker.displayName.charAt(0).toUpperCase()}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-xl font-bold">{matchmaker.displayName}</h1>
            {matchmaker.isVerified && <CheckCircle2 className="h-4 w-4 text-brand-500" />}
            {matchmaker.kycDocuments.length > 0 && <Badge variant="success" className="text-xs">KYC Verified</Badge>}
          </div>
          {matchmaker.businessName && <p className="text-muted-foreground text-sm">{matchmaker.businessName}</p>}
          <div className="flex items-center gap-4 mt-1 flex-wrap">
            {matchmaker.averageRating && (
              <span className="flex items-center gap-1 text-sm">
                <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                <strong>{matchmaker.averageRating.toFixed(1)}</strong>
                <span className="text-muted-foreground">({matchmaker.totalReviews} reviews)</span>
              </span>
            )}
            {matchmaker.totalCompletedRequests > 0 && (
              <span className="flex items-center gap-1 text-sm text-muted-foreground">
                <Users className="h-4 w-4" />{matchmaker.totalCompletedRequests} completed
              </span>
            )}
            {matchmaker.yearsOfExperience && (
              <span className="flex items-center gap-1 text-sm text-muted-foreground">
                <Briefcase className="h-4 w-4" />{matchmaker.yearsOfExperience}+ years
              </span>
            )}
          </div>
        </div>
      </div>

      {matchmaker.bio && (
        <Card>
          <CardContent className="p-4">
            <p className="text-sm whitespace-pre-line">{matchmaker.bio}</p>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        {locationParts.length > 0 && (
          <Card>
            <CardHeader className="pb-2 pt-4 px-4">
              <CardTitle className="text-sm flex items-center gap-2"><MapPin className="h-4 w-4" />Service Areas</CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4">
              <p className="text-sm text-muted-foreground">{locationParts.join(" · ")}</p>
            </CardContent>
          </Card>
        )}
        {matchmaker.languages && (
          <Card>
            <CardHeader className="pb-2 pt-4 px-4">
              <CardTitle className="text-sm">Languages</CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4">
              <p className="text-sm text-muted-foreground">{matchmaker.languages}</p>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Services */}
      {matchmaker.services.length > 0 && (
        <div>
          <h2 className="text-base font-semibold mb-3">Services</h2>
          <div className="space-y-2">
            {matchmaker.services.map((s) => (
              <Card key={s.id} className={`cursor-pointer transition-colors ${selectedService === s.id ? "border-primary ring-1 ring-primary" : "hover:border-primary/40"}`}
                onClick={() => setSelectedService(selectedService === s.id ? "" : s.id)}>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="font-medium">{s.title}</p>
                      {s.description && <p className="text-xs text-muted-foreground mt-0.5">{s.description}</p>}
                      {s.durationDays && <p className="text-xs text-muted-foreground">Duration: {s.durationDays} days</p>}
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-semibold">₹{(s.priceInr / 100).toLocaleString("en-IN")}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Send request */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2"><Send className="h-4 w-4" />Send Request</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {matchmaker.services.length > 0 && (
            <div className="space-y-2">
              <Label>Select a service (optional)</Label>
              <Select value={selectedService} onValueChange={setSelectedService}>
                <SelectTrigger>
                  <SelectValue placeholder="Browse service or send a general request" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">General enquiry</SelectItem>
                  {matchmaker.services.map((s) => (
                    <SelectItem key={s.id} value={s.id}>{s.title} — ₹{(s.priceInr / 100).toLocaleString("en-IN")}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
          <div className="space-y-2">
            <Label htmlFor="message">Message <span className="text-muted-foreground">(optional)</span></Label>
            <Textarea
              id="message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Describe what you're looking for, your preferences, timeline…"
              rows={3}
            />
          </div>
          <Button variant="brand" onClick={sendRequest} disabled={submitting} className="w-full">
            {submitting ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Sending…</> : "Send Request"}
          </Button>
          <p className="text-xs text-muted-foreground text-center">
            Your contact information is only shared after the matchmaker accepts your request.
          </p>
        </CardContent>
      </Card>

      {/* Reviews */}
      {matchmaker.reviews.length > 0 && (
        <div>
          <h2 className="text-base font-semibold mb-3">Reviews</h2>
          <div className="space-y-3">
            {matchmaker.reviews.map((r) => (
              <Card key={r.id}>
                <CardContent className="p-4 space-y-1">
                  <div className="flex items-center gap-2">
                    <div className="flex">
                      {[1,2,3,4,5].map((i) => (
                        <Star key={i} className={`h-3.5 w-3.5 ${i <= r.rating ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground/30"}`} />
                      ))}
                    </div>
                    <span className="text-xs text-muted-foreground">{r.customer.name ?? "Member"}</span>
                  </div>
                  {r.review && <p className="text-sm">{r.review}</p>}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
