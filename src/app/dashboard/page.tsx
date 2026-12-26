import Link from "next/link";
import type { Metadata } from "next";
import {
  ArrowRight,
  CheckCircle2,
  Circle,
  ExternalLink,
  FolderKanban,
  Globe,
  MessageSquareQuote,
  Plus,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { requireAuthenticatedContext } from "@/lib/auth";
import {
  calculateProfileCompletion,
  formatRelativeTime,
  FREE_PROJECT_LIMIT,
} from "@/lib/utils";
import type { ProfileEvent, Project, Testimonial } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ActivityChart, type ActivityChartPoint } from "@/components/dashboard/activity-chart";

export const metadata: Metadata = {
  title: "Dashboard",
};

function buildLast14DaysSeries(events: ProfileEvent[]): ActivityChartPoint[] {
  const buckets = new Map<string, number>();
  const labels: { key: string; label: string }[] = [];
  const today = new Date();

  for (let i = 13; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    const label = d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    buckets.set(key, 0);
    labels.push({ key, label });
  }

  for (const ev of events) {
    const key = new Date(ev.created_at).toISOString().slice(0, 10);
    if (buckets.has(key)) {
      buckets.set(key, (buckets.get(key) ?? 0) + 1);
    }
  }

  return labels.map(({ key, label }) => ({
    date: label,
    views: buckets.get(key) ?? 0,
  }));
}

function getFourteenDaysAgoIso(): string {
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - 14);
  return cutoff.toISOString();
}

export default async function DashboardPage() {
  const ctx = await requireAuthenticatedContext();
  if (!ctx.configured || !ctx.user) return null;

  const supabase = await createClient();
  const fourteenDaysAgo = getFourteenDaysAgoIso();

  const [projectsRes, testimonialsRes, eventsRes] = await Promise.all([
    supabase
      .from("projects")
      .select("id, title, slug, status, category, view_count, updated_at, created_at")
      .eq("user_id", ctx.user.id)
      .order("updated_at", { ascending: false }),
    supabase
      .from("testimonials")
      .select("id, client_name, company, status, created_at, project_id")
      .eq("user_id", ctx.user.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("profile_events")
      .select("id, profile_id, project_id, event_type, created_at")
      .eq("profile_id", ctx.user.id)
      .gte("created_at", fourteenDaysAgo)
      .order("created_at", { ascending: true }),
  ]);

  const projects = (projectsRes.data ?? []) as Pick<
    Project,
    "id" | "title" | "slug" | "status" | "category" | "view_count" | "updated_at" | "created_at"
  >[];
  const testimonials = (testimonialsRes.data ?? []) as Pick<
    Testimonial,
    "id" | "client_name" | "company" | "status" | "created_at" | "project_id"
  >[];
  const events = (eventsRes.data ?? []) as ProfileEvent[];

  const totalProjects = projects.length;
  const publishedProjects = projects.filter((p) => p.status === "published").length;
  const pendingTestimonials = testimonials.filter((t) => t.status === "pending").length;
  const approvedTestimonials = testimonials.filter((t) => t.status === "approved").length;
  const totalViews14d = events.length;

  const completion = calculateProfileCompletion(
    ctx.profile,
    publishedProjects,
    approvedTestimonials
  );

  const chartData = buildLast14DaysSeries(events);

  const recentActivity = [
    ...projects.slice(0, 4).map((p) => ({
      id: `proj-${p.id}`,
      type: "project" as const,
      title: p.title,
      subtitle: p.status === "published" ? "Published case study" : "Saved draft",
      timestamp: p.updated_at,
      href: `/dashboard/projects/${p.id}`,
    })),
    ...testimonials.slice(0, 4).map((t) => ({
      id: `test-${t.id}`,
      type: "testimonial" as const,
      title: `Feedback from ${t.client_name}`,
      subtitle:
        t.status === "approved"
          ? "Approved testimonial"
          : t.status === "pending"
            ? "Pending your review"
            : "Rejected testimonial",
      timestamp: t.created_at,
      href: "/dashboard/testimonials",
    })),
  ]
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    .slice(0, 6);

  const plan = ctx.profile?.plan ?? "free";
  const firstName = ctx.profile?.full_name?.trim().split(/\s+/)[0] || "there";

  return (
    <div className="space-y-8 animate-fade-up">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#666D79]">
            Workspace overview
          </p>
          <h1 className="mt-1.5 text-2xl font-semibold tracking-tight text-[#F5F6F8] sm:text-3xl">
            Welcome back, {firstName}
          </h1>
          <p className="mt-1 text-sm text-[#9298A5]">
            {ctx.profile?.username
              ? `Your public profile is ready at /p/${ctx.profile.username}.`
              : "Claim a username to activate your public Proofly URL."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {ctx.profile?.username && (
            <Button asChild variant="secondary">
              <Link href={`/p/${ctx.profile.username}`} target="_blank">
                View public profile
                <ExternalLink className="h-3.5 w-3.5" />
              </Link>
            </Button>
          )}
          <Button asChild>
            <Link href="/dashboard/projects/new">
              <Plus className="h-4 w-4" />
              New case study
            </Link>
          </Button>
        </div>
      </div>

      {/* Onboarding banner if username not set */}
      {!ctx.profile?.username && (
        <div className="flex flex-col gap-4 rounded-2xl border border-[#7C9CFF]/30 bg-[#7C9CFF]/[0.07] p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-[#F5F6F8]">
              Finish setting up your public profile
            </p>
            <p className="mt-1 text-xs text-[#C4C9D4]">
              Choose a unique username so your published case studies and testimonials have a shareable URL.
            </p>
          </div>
          <Button asChild variant="accent" size="sm">
            <Link href="/onboarding">Complete setup</Link>
          </Button>
        </div>
      )}

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center justify-between text-xs">
              Total projects
              <FolderKanban className="h-3.5 w-3.5 text-[#666D79]" />
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-semibold tracking-tight text-[#F5F6F8]">
              {totalProjects}
            </div>
            <p className="mt-1 text-xs text-[#666D79]">
              {plan === "free"
                ? `${totalProjects} / ${FREE_PROJECT_LIMIT} on Free plan`
                : "Unlimited on Pro"}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center justify-between text-xs">
              Published case studies
              <Globe className="h-3.5 w-3.5 text-[#7C9CFF]" />
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-semibold tracking-tight text-[#F5F6F8]">
              {publishedProjects}
            </div>
            <p className="mt-1 text-xs text-[#666D79]">
              {totalProjects - publishedProjects} draft
              {totalProjects - publishedProjects === 1 ? "" : "s"}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center justify-between text-xs">
              Pending testimonials
              <MessageSquareQuote className="h-3.5 w-3.5 text-amber-300" />
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-semibold tracking-tight text-[#F5F6F8]">
              {pendingTestimonials}
            </div>
            <p className="mt-1 text-xs text-[#666D79]">
              {pendingTestimonials > 0 ? (
                <Link
                  href="/dashboard/testimonials"
                  className="text-[#A9B9FF] hover:underline"
                >
                  Review submissions
                </Link>
              ) : (
                "All caught up"
              )}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center justify-between text-xs">
              Approved testimonials
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-300" />
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-semibold tracking-tight text-[#F5F6F8]">
              {approvedTestimonials}
            </div>
            <p className="mt-1 text-xs text-[#666D79]">
              Visible on public pages
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Analytics + Profile completion */}
      <div className="grid gap-6 lg:grid-cols-[1.4fr_0.6fr]">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle>Public profile activity</CardTitle>
              <CardDescription className="mt-1 text-xs">
                Real profile & case study views across the last 14 days
              </CardDescription>
            </div>
            <Badge variant={totalViews14d > 0 ? "accent" : "default"}>
              {totalViews14d} {totalViews14d === 1 ? "view" : "views"}
            </Badge>
          </CardHeader>
          <CardContent>
            <ActivityChart data={chartData} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Profile completion</CardTitle>
              <span className="font-mono text-sm font-medium text-[#A9B9FF]">
                {completion.percent}%
              </span>
            </div>
            <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.08]">
              <div
                className="h-full rounded-full bg-[#7C9CFF] transition-all duration-500"
                style={{ width: `${completion.percent}%` }}
              />
            </div>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {completion.items.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className="flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-xs transition-colors hover:bg-white/[0.04]"
              >
                {item.done ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                ) : (
                  <Circle className="h-4 w-4 shrink-0 text-[#666D79]" />
                )}
                <span
                  className={
                    item.done
                      ? "text-[#9298A5] line-through decoration-white/20"
                      : "text-[#E4E7EE]"
                  }
                >
                  {item.label}
                </span>
              </Link>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Recent activity + Quick actions */}
      <div className="grid gap-6 lg:grid-cols-[1.4fr_0.6fr]">
        <Card>
          <CardHeader>
            <CardTitle>Recent activity</CardTitle>
            <CardDescription className="text-xs">
              Latest updates across your case studies and testimonials
            </CardDescription>
          </CardHeader>
          <CardContent>
            {recentActivity.length === 0 ? (
              <div className="rounded-xl border border-dashed border-white/[0.09] bg-[#101216]/60 px-6 py-10 text-center">
                <p className="text-sm text-[#C4C9D4]">No activity yet</p>
                <p className="mt-1 text-xs text-[#666D79]">
                  Create your first case study or send a testimonial request link to get started.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-white/[0.06]">
                {recentActivity.map((item) => (
                  <Link
                    key={item.id}
                    href={item.href}
                    className="flex items-center justify-between gap-4 py-3.5 transition-colors hover:text-white group"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-[#F5F6F8] group-hover:text-[#A9B9FF]">
                        {item.title}
                      </p>
                      <p className="mt-0.5 text-xs text-[#666D79]">{item.subtitle}</p>
                    </div>
                    <span className="shrink-0 font-mono text-[11px] text-[#666D79]">
                      {formatRelativeTime(item.timestamp)}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Quick actions</CardTitle>
            <CardDescription className="text-xs">
              Jump right into your workflow
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {[
              {
                label: "Write a case study",
                desc: "Document a shipped project",
                href: "/dashboard/projects/new",
              },
              {
                label: "Request a testimonial",
                desc: "Generate a one-time client link",
                href: "/dashboard/testimonials",
              },
              {
                label: "Customize public profile",
                desc: "Update bio, stack & template",
                href: "/dashboard/profile",
              },
              {
                label: "Manage account settings",
                desc: "Username, avatar & plan",
                href: "/dashboard/settings",
              },
            ].map((action) => (
              <Link
                key={action.href}
                href={action.href}
                className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-[#101216] px-4 py-3 transition-colors hover:border-white/[0.16] hover:bg-[#1B1F27]"
              >
                <div>
                  <p className="text-sm font-medium text-[#F5F6F8]">
                    {action.label}
                  </p>
                  <p className="text-xs text-[#666D79]">{action.desc}</p>
                </div>
                <ArrowRight className="h-4 w-4 text-[#666D79]" />
              </Link>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
