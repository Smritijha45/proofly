"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Check,
  Copy,
  ExternalLink,
  Loader2,
  Plus,
  Save,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { profileSchema } from "@/lib/validators";
import type { Profile, ProfileTemplate } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AvatarUploader } from "@/components/dashboard/avatar-uploader";

const TEMPLATES: { id: ProfileTemplate; name: string; desc: string; pro?: boolean }[] = [
  { id: "minimal", name: "Minimal", desc: "Clean structured layout for developers." },
  { id: "editorial", name: "Editorial", desc: "Serif headlines and generous reading rhythm.", pro: true },
  { id: "showcase", name: "Showcase", desc: "Visual two-column case study grid.", pro: true },
];

export function ProfileEditor({
  userId,
  initialProfile,
}: {
  userId: string;
  initialProfile: Profile | null;
}) {
  const router = useRouter();
  const isPro = initialProfile?.plan === "pro";

  const [fullName, setFullName] = useState(initialProfile?.full_name ?? "");
  const [username, setUsername] = useState(initialProfile?.username ?? "");
  const [avatarUrl, setAvatarUrl] = useState<string | null>(
    initialProfile?.avatar_url ?? null
  );
  const [headline, setHeadline] = useState(initialProfile?.headline ?? "");
  const [bio, setBio] = useState(initialProfile?.bio ?? "");
  const [location, setLocation] = useState(initialProfile?.location ?? "");
  const [website, setWebsite] = useState(initialProfile?.website ?? "");
  const [contactEmail, setContactEmail] = useState(initialProfile?.contact_email ?? "");
  const [github, setGithub] = useState(initialProfile?.social_links?.github ?? "");
  const [linkedin, setLinkedin] = useState(initialProfile?.social_links?.linkedin ?? "");
  const [xLink, setXLink] = useState(initialProfile?.social_links?.x ?? "");
  const [skills, setSkills] = useState<string[]>(initialProfile?.featured_skills ?? []);
  const [skillInput, setSkillInput] = useState("");
  const [template, setTemplate] = useState<ProfileTemplate>(
    initialProfile?.template ?? "minimal"
  );
  const [hideBranding, setHideBranding] = useState(
    initialProfile?.hide_branding ?? false
  );

  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function addSkill() {
    const cleaned = skillInput.trim();
    if (!cleaned) return;
    if (!skills.includes(cleaned) && skills.length < 24) {
      setSkills([...skills, cleaned]);
    }
    setSkillInput("");
  }

  async function copyProfileUrl() {
    if (!username) return;
    const url = `${window.location.origin}/p/${username}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast.success("Public profile URL copied.");
      setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error("Could not copy URL.");
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const parsed = profileSchema.safeParse({
      username,
      full_name: fullName,
      headline,
      bio,
      website,
      location,
      contact_email: contactEmail,
      avatar_url: avatarUrl ?? "",
      featured_skills: skills,
      template: !isPro ? "minimal" : template,
      hide_branding: isPro ? hideBranding : false,
      social_links: {
        github,
        linkedin,
        x: xLink,
      },
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Please review your profile details.");
      return;
    }

    setSaving(true);
    try {
      const supabase = createClient();

      const { data: existing } = await supabase
        .from("profiles")
        .select("id")
        .eq("username", parsed.data.username)
        .neq("id", userId)
        .maybeSingle();

      if (existing) {
        setError("That username is already taken.");
        setSaving(false);
        return;
      }

      const { error: upsertError } = await supabase.from("profiles").upsert(
        {
          id: userId,
          username: parsed.data.username,
          full_name: parsed.data.full_name,
          headline: parsed.data.headline,
          bio: parsed.data.bio,
          website: parsed.data.website || null,
          location: parsed.data.location || null,
          contact_email: parsed.data.contact_email || null,
          featured_skills: parsed.data.featured_skills,
          template: parsed.data.template,
          hide_branding: parsed.data.hide_branding,
          social_links: parsed.data.social_links,
          onboarding_completed: true,
        },
        { onConflict: "id" }
      );

      if (upsertError) {
        setError(upsertError.message);
        return;
      }

      toast.success("Public profile updated.");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save profile.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSave} className="space-y-8 animate-fade-up" noValidate>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#5C626E]">
            Public showcase
          </p>
          <h1 className="mt-1.5 text-2xl font-semibold tracking-tight text-[#ECEEF2] sm:text-3xl">
            Public Profile
          </h1>
          <p className="mt-1 text-sm text-[#8E95A2]">
            Shape how visitors experience your credibility on one shareable URL.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {username && (
            <>
              <Button type="button" variant="outline" size="sm" onClick={() => void copyProfileUrl()}>
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                Copy URL
              </Button>
              <Button asChild variant="secondary" size="sm">
                <Link href={`/p/${username}`} target="_blank">
                  View live
                  <ExternalLink className="h-3.5 w-3.5" />
                </Link>
              </Button>
            </>
          )}
          <Button type="submit" variant="accent" disabled={saving}>
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Save profile
          </Button>
        </div>
      </div>

      {error && (
        <div className="flex items-start gap-2.5 rounded-xl border border-rose-400/25 bg-rose-400/10 p-4 text-sm text-rose-200">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1.4fr_0.9fr] items-start">
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Identity & bio</CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <AvatarUploader
                displayName={fullName || username || "Profile"}
                value={avatarUrl}
                onChange={setAvatarUrl}
              />

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="pfName">Display name</Label>
                  <Input
                    id="pfName"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="pfUsername">Username</Label>
                  <Input
                    id="pfUsername"
                    className="font-mono text-xs"
                    value={username}
                    onChange={(e) =>
                      setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))
                    }
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="pfHeadline">Headline</Label>
                <Input
                  id="pfHeadline"
                  placeholder="Senior Software Engineer · Systems & Product"
                  value={headline}
                  onChange={(e) => setHeadline(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="pfBio">Bio</Label>
                <Textarea
                  id="pfBio"
                  placeholder="Tell prospective clients or teams what kind of work you focus on..."
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  rows={4}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="pfLocation">Location (optional)</Label>
                  <Input
                    id="pfLocation"
                    placeholder="Bengaluru / Remote"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="pfContactEmail">Public contact email (optional)</Label>
                  <Input
                    id="pfContactEmail"
                    type="email"
                    placeholder="hello@yourdomain.com"
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Links & social profiles</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="pfWebsite">Personal website</Label>
                <Input
                  id="pfWebsite"
                  type="url"
                  placeholder="https://yourdomain.com"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="pfGithub">GitHub URL</Label>
                <Input
                  id="pfGithub"
                  type="url"
                  placeholder="https://github.com/username"
                  value={github}
                  onChange={(e) => setGithub(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="pfLinkedin">LinkedIn URL</Label>
                <Input
                  id="pfLinkedin"
                  type="url"
                  placeholder="https://linkedin.com/in/username"
                  value={linkedin}
                  onChange={(e) => setLinkedin(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="pfX">X / Twitter URL</Label>
                <Input
                  id="pfX"
                  type="url"
                  placeholder="https://x.com/username"
                  value={xLink}
                  onChange={(e) => setXLink(e.target.value)}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Core skills</CardTitle>
              <CardDescription className="text-xs">
                Combined with technologies from your published case studies.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex gap-2">
                <Input
                  placeholder="Add a skill (e.g. Next.js, Go, Postgres)"
                  value={skillInput}
                  onChange={(e) => setSkillInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addSkill();
                    }
                  }}
                />
                <Button type="button" variant="secondary" onClick={addSkill}>
                  <Plus className="h-4 w-4" />
                  Add
                </Button>
              </div>
              {skills.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {skills.map((skill) => (
                    <span
                      key={skill}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.1] bg-[#0C0E11] px-2.5 py-1 font-mono text-xs text-[#D6DAE2]"
                    >
                      {skill}
                      <button
                        type="button"
                        onClick={() => setSkills(skills.filter((s) => s !== skill))}
                        className="text-[#5C626E] hover:text-[#ECEEF2] cursor-pointer"
                        aria-label={`Remove ${skill}`}
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Profile template</CardTitle>
              <CardDescription className="text-xs">
                Choose how your public page presents your case studies.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {TEMPLATES.map((tpl) => {
                const locked = Boolean(tpl.pro && !isPro);
                const active = template === tpl.id;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    disabled={locked}
                    onClick={() => !locked && setTemplate(tpl.id)}
                    className={`w-full rounded-xl border p-4 text-left transition-colors ${
                      active
                        ? "border-[#9BB0D3]/45 bg-[#9BB0D3]/[0.08]"
                        : "border-white/[0.08] bg-[#0C0E11] hover:border-white/[0.15]"
                    } ${locked ? "opacity-65 cursor-not-allowed" : "cursor-pointer"}`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-medium text-[#ECEEF2]">
                        {tpl.name}
                      </span>
                      {tpl.pro && !isPro ? (
                        <Badge variant="accent">Pro</Badge>
                      ) : active ? (
                        <Badge variant="success">Active</Badge>
                      ) : null}
                    </div>
                    <p className="mt-1 text-xs text-[#8E95A2]">{tpl.desc}</p>
                  </button>
                );
              })}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Branding</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-[#0C0E11] px-4 py-3">
                <div>
                  <p className="text-sm font-medium text-[#ECEEF2]">
                    Hide Proofly attribution
                  </p>
                  <p className="text-xs text-[#5C626E]">
                    {isPro ? "Remove footer badge" : "Planned for Pro tier"}
                  </p>
                </div>
                <Switch
                  checked={isPro ? hideBranding : false}
                  onCheckedChange={setHideBranding}
                  disabled={!isPro}
                  aria-label="Hide Proofly branding"
                />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </form>
  );
}
