"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Loader2, LogOut, Save } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { usernameSchema } from "@/lib/validators";
import { formatDate } from "@/lib/utils";
import type { Profile, Subscription } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AvatarUploader } from "@/components/dashboard/avatar-uploader";

export function SettingsPanel({
  userId,
  userEmail,
  createdAt,
  initialProfile,
  subscription,
}: {
  userId: string;
  userEmail: string;
  createdAt: string;
  initialProfile: Profile | null;
  subscription: Subscription | null;
}) {
  const router = useRouter();
  const [fullName, setFullName] = useState(initialProfile?.full_name ?? "");
  const [username, setUsername] = useState(initialProfile?.username ?? "");
  const [avatarUrl, setAvatarUrl] = useState<string | null>(
    initialProfile?.avatar_url ?? null
  );
  const [github, setGithub] = useState(initialProfile?.social_links?.github ?? "");
  const [linkedin, setLinkedin] = useState(initialProfile?.social_links?.linkedin ?? "");
  const [xLink, setXLink] = useState(initialProfile?.social_links?.x ?? "");

  const [saving, setSaving] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (fullName.trim().length < 2) {
      setError("Full name must be at least 2 characters.");
      return;
    }

    const parsedUsername = usernameSchema.safeParse(username);
    if (!parsedUsername.success) {
      setError(parsedUsername.error.issues[0]?.message ?? "Invalid username.");
      return;
    }

    setSaving(true);
    try {
      const supabase = createClient();

      const { data: existing } = await supabase
        .from("profiles")
        .select("id")
        .eq("username", parsedUsername.data)
        .neq("id", userId)
        .maybeSingle();

      if (existing) {
        setError("That username is already taken.");
        setSaving(false);
        return;
      }

      const { error: updateError } = await supabase.from("profiles").upsert(
        {
          id: userId,
          full_name: fullName.trim(),
          username: parsedUsername.data,
          social_links: {
            ...(initialProfile?.social_links ?? {}),
            github: github.trim(),
            linkedin: linkedin.trim(),
            x: xLink.trim(),
          },
          onboarding_completed: true,
        },
        { onConflict: "id" }
      );

      if (updateError) {
        setError(updateError.message);
        return;
      }

      toast.success("Account settings saved.");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save settings.");
    } finally {
      setSaving(false);
    }
  }

  async function handleLogout() {
    setSigningOut(true);
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
      router.push("/login");
      router.refresh();
    } catch {
      toast.error("Could not sign out.");
      setSigningOut(false);
    }
  }

  const plan = subscription?.plan ?? initialProfile?.plan ?? "free";

  return (
    <div className="space-y-8 animate-fade-up max-w-4xl">
      <div>
        <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#5C626E]">
          Account
        </p>
        <h1 className="mt-1.5 text-2xl font-semibold tracking-tight text-[#ECEEF2] sm:text-3xl">
          Settings
        </h1>
        <p className="mt-1 text-sm text-[#8E95A2]">
          Manage your profile image, handle, social links, and subscription status.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6" noValidate>
        {error && (
          <div className="flex items-start gap-2.5 rounded-xl border border-rose-400/25 bg-rose-400/10 p-4 text-sm text-rose-200">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <Card>
          <CardHeader>
            <CardTitle>Profile details</CardTitle>
            <CardDescription className="text-xs">
              Update your avatar, display name, and public Proofly username.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <AvatarUploader
              displayName={fullName || username || userEmail}
              value={avatarUrl}
              onChange={setAvatarUrl}
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="setName">Full name</Label>
                <Input
                  id="setName"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="setUsername">Username</Label>
                <Input
                  id="setUsername"
                  className="font-mono text-xs"
                  value={username}
                  onChange={(e) =>
                    setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))
                  }
                  required
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="setGithub">GitHub</Label>
                <Input
                  id="setGithub"
                  type="url"
                  placeholder="https://github.com/..."
                  value={github}
                  onChange={(e) => setGithub(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="setLinkedin">LinkedIn</Label>
                <Input
                  id="setLinkedin"
                  type="url"
                  placeholder="https://linkedin.com/in/..."
                  value={linkedin}
                  onChange={(e) => setLinkedin(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="setX">X / Twitter</Label>
                <Input
                  id="setX"
                  type="url"
                  placeholder="https://x.com/..."
                  value={xLink}
                  onChange={(e) => setXLink(e.target.value)}
                />
              </div>
            </div>

            <div className="flex justify-end">
              <Button type="submit" variant="accent" disabled={saving}>
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                Save changes
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>

      {/* Workspace status (payment backend remains intact for future activation) */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <div>
            <CardTitle>Workspace</CardTitle>
            <CardDescription className="mt-1 text-xs">
              Active status for your Proofly account.
            </CardDescription>
          </div>
          <Badge>{plan === "pro" ? "Pro" : "Active"}</Badge>
        </CardHeader>
      </Card>

      {/* Account info & Logout */}
      <Card>
        <CardHeader>
          <CardTitle>Account information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2 text-sm">
            <div className="rounded-xl border border-white/[0.08] bg-[#0C0E11] px-4 py-3">
              <p className="text-xs text-[#5C626E]">Email address</p>
              <p className="mt-1 font-medium text-[#ECEEF2]">{userEmail}</p>
            </div>
            <div className="rounded-xl border border-white/[0.08] bg-[#0C0E11] px-4 py-3">
              <p className="text-xs text-[#5C626E]">Member since</p>
              <p className="mt-1 font-medium text-[#ECEEF2]">{formatDate(createdAt)}</p>
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-white/[0.07] pt-4">
            <p className="text-xs text-[#5C626E]">
              Sign out from your active Proofly session on this device.
            </p>
            <Button
              type="button"
              variant="outline"
              disabled={signingOut}
              onClick={() => void handleLogout()}
            >
              {signingOut ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <LogOut className="h-4 w-4" />
              )}
              Log out
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
