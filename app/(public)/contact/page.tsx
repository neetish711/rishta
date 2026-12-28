"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Mail, MessageSquare } from "lucide-react";

export default function ContactPage() {
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const { toast } = useToast();

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    // In dev, just log — no real email
    await new Promise((r) => setTimeout(r, 800));
    setLoading(false);
    setSent(true);
    toast({ title: "Message sent! We'll get back to you within 2 business days." });
  }

  return (
    <div className="container-narrow py-16">
      <div className="text-center mb-10">
        <h1 className="text-4xl font-bold">Contact Us</h1>
        <p className="text-muted-foreground mt-3">
          Have a question, feedback, or want to report an issue? We're here to help.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        <div className="space-y-6">
          <div className="flex items-start gap-3">
            <Mail className="h-5 w-5 text-brand-500 mt-0.5" />
            <div>
              <p className="font-medium">General enquiries</p>
              <p className="text-muted-foreground text-sm">hello@rishta.dev</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <MessageSquare className="h-5 w-5 text-brand-500 mt-0.5" />
            <div>
              <p className="font-medium">Support</p>
              <p className="text-muted-foreground text-sm">support@rishta.dev</p>
              <p className="text-muted-foreground text-xs mt-1">We aim to respond within 2 business days.</p>
            </div>
          </div>
          <div className="p-4 rounded-lg bg-muted text-sm">
            <p className="font-medium mb-1">For matchmakers</p>
            <p className="text-muted-foreground">
              Interested in listing yourself as a professional matchmaker on the platform?
              Email us at matchmakers@rishta.dev with a brief introduction.
            </p>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Send a message</CardTitle>
          </CardHeader>
          <CardContent>
            {sent ? (
              <div className="text-center py-8">
                <p className="text-green-600 font-medium">Message sent!</p>
                <p className="text-muted-foreground text-sm mt-1">We'll be in touch soon.</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="name">Name</Label>
                  <Input id="name" required placeholder="Your name" />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" type="email" required placeholder="you@example.com" />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="subject">Subject</Label>
                  <Input id="subject" required placeholder="How can we help?" />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="message">Message</Label>
                  <Textarea id="message" required rows={4} placeholder="Tell us more…" />
                </div>
                <Button type="submit" variant="brand" className="w-full" disabled={loading}>
                  {loading ? "Sending…" : "Send Message"}
                </Button>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
