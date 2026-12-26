import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  Quote,
} from "lucide-react";
import { GithubIcon } from "@/components/shared/social-icons";
import { isSupabaseConfigured } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import { formatDate, safeExternalUrl } from "@/lib/utils";
import type { Profile, Project, PublicTestimonial } from "@/lib/types";
import { ProoflyLogo } from "@/components/shared/logo";
import { SetupRequired } from "@/components/shared/setup-required";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ViewTracker } from "@/components/public/view-tracker";

async function loadCaseStudy(username: string, slug: string) {
  const supabase = await createClient();
  const { data: profileData } = await supabase
    .from("profiles")
    .select(
      "id, username, full_name, headline, avatar_url, plan, hide_branding"
    )
    .eq("username", username.toLowerCase())
    .maybeSingle();

  if (!profileData) return null;

  const { data: projectData } = await supabase
    .from("projects")
    .select("*")
    .eq("user_id", profileData.id)
    .eq("slug", slug.toLowerCase())
    .eq("status", "published")
    .maybeSingle();

  if (!projectData) return null;

  const { data: testimonialsData } = await supabase
    .from("public_testimonials")
    .select("id, user_id, project_id, client_name, client_role, company, feedback, status, created_at")
    .eq("project_id", projectData.id)
    .order("created_at", { ascending: false });

  return {
    profile: profileData as Pick<
      Profile,
      "id" | "username" | "full_name" | "headline" | "avatar_url" | "plan" | "hide_branding"
    >,
    project: projectData as Project,
    testimonials: (testimonialsData ?? []) as PublicTestimonial[],
  };
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ username: string; slug: string }>;
}): Promise<Metadata> {
  if (!isSupabaseConfigured()) return { title: "Case Study" };
  const { username, slug } = await params;
  const loaded = await loadCaseStudy(username, slug);
  if (!loaded) return { title: "Case study not found" };

  return {
    title: `${loaded.project.title} — ${loaded.profile.full_name || loaded.profile.username}`,
    description: loaded.project.description,
    openGraph: {
      title: loaded.project.title,
      description: loaded.project.description,
      images: loaded.project.cover_image ? [loaded.project.cover_image] : undefined,
      type: "article",
    },
  };
}

function NarrativeParagraphs({ text }: { text: string }) {
  const blocks = text
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <div className="case-prose mt-4">
      {blocks.map((block, idx) => (
        <p key={idx} className="whitespace-pre-line">
          {block}
        </p>
      ))}
    </div>
  );
}

export default async function PublicCaseStudyPage({
  params,
}: {
  params: Promise<{ username: string; slug: string }>;
}) {
  if (!isSupabaseConfigured()) {
    return <SetupRequired title="Connect Supabase to view published case studies" />;
  }

  const { username, slug } = await params;
  const loaded = await loadCaseStudy(username, slug);
  if (!loaded) notFound();

  const { profile, project, testimonials } = loaded;
  const liveUrl = safeExternalUrl(project.live_url);
  const githubUrl = safeExternalUrl(project.github_url);
  const showBranding = !(profile.plan === "pro" && profile.hide_branding);

  return (
    <div className="min-h-screen bg-[#08090B] text-[#F5F6F8]">
      <ViewTracker
        profileId={profile.id}
        projectId={project.id}
        eventType="project_view"
      />

      <article className="mx-auto max-w-4xl px-6 py-12 sm:py-20">
        <Link
          href={`/p/${profile.username}`}
          className="inline-flex items-center gap-2 text-xs font-medium text-[#9298A5] transition-colors hover:text-[#F5F6F8]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to {profile.full_name || `@${profile.username}`}
        </Link>

        <header className="mt-8">
          <div className="flex flex-wrap items-center gap-2.5">
            <Badge variant="accent">{project.category}</Badge>
            <span className="text-xs text-[#666D79]">
              Updated {formatDate(project.updated_at)}
            </span>
          </div>

          <h1 className="mt-5 text-3xl font-semibold tracking-[-0.03em] text-[#F5F6F8] sm:text-5xl sm:leading-[1.1]">
            {project.title}
          </h1>

          <p className="mt-5 text-lg leading-relaxed text-[#9298A5]">
            {project.description}
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-y border-white/[0.08] py-4">
            <div className="text-sm">
              <Link
                href={`/p/${profile.username}`}
                className="font-medium text-[#F5F6F8] hover:text-[#A9B9FF]"
              >
                {profile.full_name || profile.username}
              </Link>
              {profile.headline && (
                <span className="ml-2 hidden text-xs text-[#666D79] sm:inline">
                  · {profile.headline}
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {liveUrl && (
                <Button asChild size="sm" variant="default">
                  <a href={liveUrl} target="_blank" rel="noopener noreferrer">
                    Live project
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </Button>
              )}
              {githubUrl && (
                <Button asChild size="sm" variant="secondary">
                  <a href={githubUrl} target="_blank" rel="noopener noreferrer">
                    <GithubIcon className="h-3.5 w-3.5" />
                    Source code
                  </a>
                </Button>
              )}
            </div>
          </div>
        </header>

        {project.cover_image && (
          <div className="mt-10 relative aspect-[16/9] w-full overflow-hidden rounded-2xl border border-white/[0.1] bg-[#101216]">
            <Image
              src={project.cover_image}
              alt={project.title}
              fill
              sizes="(max-width: 896px) 100vw, 896px"
              className="object-cover"
              priority
            />
          </div>
        )}

        <div className="mt-14 space-y-12">
          {project.problem && (
            <section>
              <h2 className="font-mono text-xs uppercase tracking-[0.16em] text-[#7C9CFF]">
                Problem
              </h2>
              <NarrativeParagraphs text={project.problem} />
            </section>
          )}

          {project.solution && (
            <section>
              <h2 className="font-mono text-xs uppercase tracking-[0.16em] text-[#7C9CFF]">
                Solution
              </h2>
              <NarrativeParagraphs text={project.solution} />
            </section>
          )}

          {project.implementation_details && (
            <section>
              <h2 className="font-mono text-xs uppercase tracking-[0.16em] text-[#7C9CFF]">
                Implementation Details
              </h2>
              <NarrativeParagraphs text={project.implementation_details} />
            </section>
          )}

          {project.outcomes?.length > 0 && (
            <section>
              <h2 className="font-mono text-xs uppercase tracking-[0.16em] text-[#7C9CFF]">
                Key Outcomes
              </h2>
              <ul className="mt-5 grid gap-3">
                {project.outcomes.map((outcome, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-3 rounded-xl border border-white/[0.08] bg-[#101216] p-4 text-sm text-[#E4E7EE]"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#7C9CFF]" />
                    <span>{outcome}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {project.tech_stack?.length > 0 && (
            <section>
              <h2 className="font-mono text-xs uppercase tracking-[0.16em] text-[#7C9CFF]">
                Technology Stack
              </h2>
              <div className="mt-4 flex flex-wrap gap-2">
                {project.tech_stack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-lg border border-white/[0.09] bg-[#15181E] px-3 py-1.5 font-mono text-xs text-[#D6DAE2]"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </section>
          )}

          {project.screenshots?.length > 0 && (
            <section>
              <h2 className="font-mono text-xs uppercase tracking-[0.16em] text-[#7C9CFF]">
                Screenshots
              </h2>
              <div className="mt-5 grid gap-5 sm:grid-cols-2">
                {project.screenshots.map((url, idx) => (
                  <a
                    key={`${url}-${idx}`}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group relative aspect-[16/10] overflow-hidden rounded-xl border border-white/[0.09] bg-[#101216]"
                  >
                    <Image
                      src={url}
                      alt={`${project.title} screenshot ${idx + 1}`}
                      fill
                      sizes="(max-width: 768px) 100vw, 440px"
                      className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </a>
                ))}
              </div>
            </section>
          )}

          {testimonials.length > 0 && (
            <section className="space-y-4">
              <h2 className="font-mono text-xs uppercase tracking-[0.16em] text-[#7C9CFF]">
                Client Testimonial{testimonials.length > 1 ? "s" : ""}
              </h2>
              {testimonials.map((t) => (
                <div
                  key={t.id}
                  className="rounded-2xl border border-[#7C9CFF]/25 bg-gradient-to-br from-[#161B26] to-[#101216] p-7 sm:p-9"
                >
                  <Quote className="h-6 w-6 text-[#7C9CFF]/70" />
                  <blockquote className="mt-4 font-serif text-2xl italic leading-relaxed text-[#F5F6F8]">
                    “{t.feedback}”
                  </blockquote>
                  <div className="mt-5 text-sm">
                    <span className="font-medium text-[#F5F6F8]">
                      {t.client_name}
                    </span>
                    <span className="mx-2 text-[#666D79]">·</span>
                    <span className="text-[#9298A5]">
                      {t.client_role}
                      {t.company ? `, ${t.company}` : ""}
                    </span>
                  </div>
                </div>
              ))}
            </section>
          )}
        </div>

        <footer className="mt-20 flex flex-col items-center justify-between gap-4 border-t border-white/[0.08] pt-8 sm:flex-row">
          <Link
            href={`/p/${profile.username}`}
            className="text-xs text-[#9298A5] hover:text-[#F5F6F8]"
          >
            View more work by {profile.full_name || `@${profile.username}`}
          </Link>
          {showBranding && (
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-[#101216] px-3 py-1.5 text-xs text-[#9298A5] hover:border-white/[0.16] hover:text-[#F5F6F8]"
            >
              Published on <ProoflyLogo href={null} size="sm" />
            </Link>
          )}
        </footer>
      </article>
    </div>
  );
}
