"use client";

import { useState } from "react";
import { AlertCircle, CheckCircle2, Loader2, ShieldCheck } from "lucide-react";
import { clientTestimonialSubmissionSchema } from "@/lib/validators";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

export function ClientTestimonialForm({
  token,
  defaultName,
  projectTitle,
  ownerName,
}: {
  token: string;
  defaultName: string;
  projectTitle: string;
  ownerName: string;
}) {
  const [clientName, setClientName] = useState(defaultName);
  const [clientRole, setClientRole] = useState("");
  const [company, setCompany] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [feedback, setFeedback] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const parsed = clientTestimonialSubmissionSchema.safeParse({
      client_name: clientName,
      client_role: clientRole,
      company,
      client_email: clientEmail,
      feedback,
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Please review your feedback.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`/api/testimonials/request/${encodeURIComponent(token)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const json = (await res.json()) as { error?: string; success?: boolean };

      if (!res.ok) {
        setError(json.error ?? "Could not submit feedback.");
        return;
      }

      setSubmitted(true);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div className="space-y-4 rounded-2xl border border-emerald-400/25 bg-emerald-400/[0.07] p-7 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-emerald-400/30 bg-emerald-400/15 text-emerald-300">
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <h2 className="text-xl font-semibold text-[#F5F6F8]">
          Thank you for sharing your feedback
        </h2>
        <p className="mx-auto max-w-md text-sm leading-relaxed text-[#C4C9D4]">
          Your testimonial for <span className="font-medium text-[#F5F6F8]">{projectTitle}</span> has been sent to {ownerName} for review. This one-time link is now closed.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-rose-400/25 bg-rose-400/10 p-3.5 text-xs text-rose-200"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="clientName">Your name</Label>
          <Input
            id="clientName"
            placeholder="Alex Rivera"
            value={clientName}
            onChange={(e) => setClientName(e.target.value)}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="clientRole">Role / title</Label>
          <Input
            id="clientRole"
            placeholder="Founder, Product Lead, CTO..."
            value={clientRole}
            onChange={(e) => setClientRole(e.target.value)}
            required
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="company">Company (optional)</Label>
          <Input
            id="company"
            placeholder="Company name"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="clientEmail">Email (optional, kept private)</Label>
          <Input
            id="clientEmail"
            type="email"
            placeholder="you@company.com"
            value={clientEmail}
            onChange={(e) => setClientEmail(e.target.value)}
          />
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="feedback">Project feedback</Label>
          <span className="font-mono text-[11px] text-[#666D79]">
            {feedback.length}/2500
          </span>
        </div>
        <Textarea
          id="feedback"
          placeholder={`What stood out about working with ${ownerName} on ${projectTitle}?`}
          value={feedback}
          onChange={(e) => setFeedback(e.target.value.slice(0, 2500))}
          rows={5}
          required
        />
      </div>

      <div className="flex items-start gap-2.5 rounded-xl border border-white/[0.08] bg-[#0B0D11] p-3.5 text-xs text-[#9298A5]">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#7C9CFF]" />
        <span>
          Your email is never displayed publicly. Only approved name, role, company, and feedback appear on {ownerName}&apos;s public case study.
        </span>
      </div>

      <Button type="submit" variant="accent" size="lg" className="w-full" disabled={submitting}>
        {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
        Submit testimonial
      </Button>
    </form>
  );
}
