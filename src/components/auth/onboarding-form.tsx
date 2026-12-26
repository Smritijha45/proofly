"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowRight, CheckCircle2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { usernameSchema } from "@/lib/validators";
import { slugify } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import type { Profile } from "@/lib/types";

export function OnboardingForm({
  userId,
  initialProfile,
  userFullName,
}: {
  userId: string;
  initialProfile: Profile | null;
  userFullName: string;
}) {
  const router = useRouter();
  const [fullName, setFullName] = useState(
    initialProfile?.full_name || userFullName || ""
  );
  const [username, setUsername] = useState(
    initialProfile?.username || slugify(userFullName || "").slice(0, 24)
  );
  const [headline, setHeadline] = useState(initialProfile?.headline || "");
  const [bio, setBio] = useState(initialProfile?.bio || "");
  const [skillsInput, setSkillsInput] = useState(
    initialProfile?.featured_skills?.join(", ") || ""
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const normalizedUsername = username.trim().toLowerCase();
  const usernameCheck = normalizedUsername
    ? usernameSchema.safeParse(normalizedUsername)
    : null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (fullName.trim().length < 2) {
      setError("Please enter your full name.");
      return;
    }

    const parsedUsername = usernameSchema.safeParse(normalizedUsername);
    if (!parsedUsername.success) {
      setError(parsedUsername.error.issues[0]?.message ?? "Invalid username.");
      return;
    }

    const skills = skillsInput
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 20);

    setLoading(true);
    try {
      const supabase = createClient();

      // Check availability
      const { data: existing } = await supabase
        .from("profiles")
        .select("id")
        .eq("username", parsedUsername.data)
        .neq("id", userId)
        .maybeSingle();

      if (existing) {
        setError("That username is already taken. Try another handle.");
        setLoading(false);
        return;
      }

      const { error: upsertError } = await supabase.from("profiles").upsert(
        {
          id: userId,
          username: parsedUsername.data,
          full_name: fullName.trim(),
          headline: headline.trim(),
          bio: bio.trim(),
          featured_skills: skills,
          onboarding_completed: true,
        },
        { onConflict: "id" }
      );

      if (upsertError) {
        if (upsertError.code === "23505") {
          setError("That username is already taken. Please pick another.");
        } else {
          setError(upsertError.message);
        }
        return;
      }

      toast.success("Profile created. Welcome to Proofly.");
      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save profile.");
    } finally {
      setLoading(false);
    }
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

      <div className="space-y-2">
        <Label htmlFor="fullName">Full name</Label>
        <Input
          id="fullName"
          placeholder="Your name"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="username">Public Proofly URL</Label>
        <div className="flex items-center overflow-hidden rounded-xl border border-white/[0.1] bg-[#101216] focus-within:border-[#7C9CFF]/60 focus-within:ring-2 focus-within:ring-[#7C9CFF]/20">
          <span className="border-r border-white/[0.08] bg-[#15181E] px-3 py-2.5 font-mono text-xs text-[#666D79]">
            proofly.app/p/
          </span>
          <input
            id="username"
            type="text"
            placeholder="your-handle"
            value={username}
            onChange={(e) =>
              setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))
            }
            className="h-10 w-full bg-transparent px-3 font-mono text-sm text-[#F5F6F8] placeholder:text-[#666D79] focus:outline-none"
            required
          />
        </div>
        {usernameCheck && (
          <p
            className={`flex items-center gap-1.5 text-xs ${
              usernameCheck.success ? "text-emerald-300" : "text-rose-300"
            }`}
          >
            {usernameCheck.success ? (
              <>
                <CheckCircle2 className="h-3.5 w-3.5" />
                Valid handle format
              </>
            ) : (
              usernameCheck.error.issues[0]?.message
            )}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="headline">Professional headline</Label>
        <Input
          id="headline"
          placeholder="e.g. Senior Full-Stack Engineer · TypeScript & PostgreSQL"
          value={headline}
          onChange={(e) => setHeadline(e.target.value)}
          maxLength={120}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="bio">Short bio</Label>
        <Textarea
          id="bio"
          placeholder="Summarize what you build and the problems you specialize in solving..."
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          rows={3}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="skills">Core skills (comma-separated)</Label>
        <Input
          id="skills"
          placeholder="TypeScript, Next.js, PostgreSQL, Supabase"
          value={skillsInput}
          onChange={(e) => setSkillsInput(e.target.value)}
        />
      </div>

      <Button type="submit" size="lg" className="w-full" disabled={loading}>
        {loading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <ArrowRight className="h-4 w-4" />
        )}
        Launch my dashboard
      </Button>
    </form>
  );
}
