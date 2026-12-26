import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import {
  ArrowRight,
  ExternalLink,
  Globe,
  Mail,
  MapPin,
  Quote,
} from "lucide-react";
import { GithubIcon, LinkedinIcon } from "@/components/shared/social-icons";
import { isSupabaseConfigured } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import { getInitials, safeExternalUrl } from "@/lib/utils";
import type { Profile, Project, PublicTestimonial } from "@/lib/types";
import { ProoflyLogo } from "@/components/shared/logo";
import { SetupRequired } from "@/components/shared/setup-required";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ViewTracker } from "@/components/public/view-tracker";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ username: string }>;
}): Promise<Metadata> {
  if (!isSupabaseConfigured()) return { title: "Proofly Profile" };
  const { username } = await params;
  const supabase = await createClient();
  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, headline, bio, username")
    .eq("username", username.toLowerCase())
    .maybeSingle();

  if (!profile) return { title: "Profile not found" };
  const name = profile.full_name || `@${profile.username}`;
  return {
    title: `${name} — Proof of Work`,
    description: profile.headline || profile.bio || `Published case studies and client testimonials by ${name}.`,
    openGraph: {
      title: `${name} — Proofly`,
      description: profile.headline || `Explore verified work by ${name}.`,
      type: "profile",
    },
  };
}

export default async function PublicProfilePage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  if (!isSupabaseConfigured()) {
    return <SetupRequired title="Connect Supabase to load public profiles" />;
  }

  const { username } = await params;
  const supabase = await createClient();

  const { data: profileData } = await supabase
    .from("profiles")
    .select(
      "id, username, full_name, headline, bio, avatar_url, website, location, contact_email, social_links, featured_skills, template, plan, hide_branding, onboarding_completed, created_at, updated_at"
    )
    .eq("username", username.toLowerCase())
    .maybeSingle();

  if (!profileData) notFound();
  const profile = profileData as Profile;

  // Query ONLY published projects and public_testimonials view (no client_email!)
  const [projectsRes, testimonialsRes] = await Promise.all([
    supabase
      .from("projects")
      .select(
        "id, user_id, title, slug, description, tech_stack, cover_image, category, is_featured, status, created_at, updated_at"
      )
      .eq("user_id", profile.id)
      .eq("status", "published")
      .order("is_featured", { ascending: false })
      .order("updated_at", { ascending: false }),
    supabase
      .from("public_testimonials")
      .select("id, user_id, project_id, client_name, client_role, company, feedback, status, created_at")
      .eq("user_id", profile.id)
      .order("created_at", { ascending: false }),
  ]);

  const projects = (projectsRes.data ?? []) as Project[];
  const testimonials = (testimonialsRes.data ?? []) as PublicTestimonial[];

  const projectMap = new Map(projects.map((p) => [p.id, p]));
  const aggregatedSkills = Array.from(
    new Set([
      ...(profile.featured_skills ?? []),
      ...projects.flatMap((p) => p.tech_stack ?? []),
    ])
  ).slice(0, 24);

  const websiteUrl = safeExternalUrl(profile.website);
  const githubUrl = safeExternalUrl(profile.social_links?.github);
  const linkedinUrl = safeExternalUrl(profile.social_links?.linkedin);
  const xUrl = safeExternalUrl(profile.social_links?.x);
  const showBranding = !(profile.plan === "pro" && profile.hide_branding);

  const isEditorial = profile.template === "editorial";
  const isShowcase = profile.template === "showcase";

  return (
    <div className="min-h-screen bg-[#07080A] text-[#ECEEF2]">
      <ViewTracker profileId={profile.id} eventType="profile_view" />

      <div className="pointer-events-none fixed inset-x-0 top-0 h-80 hero-surface-wash opacity-60" />

      <div className="relative mx-auto max-w-5xl px-6 py-12 sm:py-16">
        {/* Top bar */}
        <div className="flex items-center justify-between mb-12">
          <Link
            href={`/p/${profile.username}`}
            className="font-mono text-xs text-[#8E95A2] hover:text-[#ECEEF2]"
          >
            @{profile.username}
          </Link>
          <div className="flex items-center gap-3">
            {profile.contact_email && (
              <Button asChild size="sm" variant="default">
                <a href={`mailto:${profile.contact_email}`}>
                  <Mail className="h-3.5 w-3.5" />
                  Get in touch
                </a>
              </Button>
            )}
          </div>
        </div>

        {/* Hero Profile Header */}
        <header
          className={
            isEditorial
              ? "border-b border-white/[0.08] pb-14"
              : "rounded-xl border border-white/[0.09] bg-[#0C0E11]/90 p-7 sm:p-10"
          }
        >
          <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
              {profile.avatar_url ? (
                <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-white/[0.12] bg-[#171A20]">
                  <Image
                    src={profile.avatar_url}
                    alt={profile.full_name || profile.username || "Profile avatar"}
                    fill
                    sizes="80px"
                    className="object-cover"
                    priority
                    unoptimized
                  />
                </div>
              ) : (
                <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl border border-white/[0.12] bg-[#171A20] text-xl font-semibold text-[#C4D1E6]">
                  {getInitials(profile.full_name || profile.username)}
                </div>
              )}

              <div className="max-w-2xl">
                <h1
                  className={
                    isEditorial
                      ? "font-serif text-4xl font-normal tracking-tight text-[#ECEEF2] sm:text-5xl"
                      : "text-2xl font-semibold tracking-[-0.025em] text-[#ECEEF2] sm:text-3xl"
                  }
                >
                  {profile.full_name || profile.username}
                </h1>
                {profile.headline && (
                  <p className="mt-2 text-base text-[#C4D1E6]">
                    {profile.headline}
                  </p>
                )}
                {profile.bio && (
                  <p className="mt-4 text-sm leading-relaxed text-[#8E95A2] sm:text-[15px]">
                    {profile.bio}
                  </p>
                )}

                <div className="mt-5 flex flex-wrap items-center gap-4 text-xs text-[#8E95A2]">
                  {profile.location && (
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-[#5C626E]" />
                      {profile.location}
                    </span>
                  )}
                  {websiteUrl && (
                    <a
                      href={websiteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 hover:text-[#ECEEF2]"
                    >
                      <Globe className="h-3.5 w-3.5 text-[#5C626E]" />
                      Website
                    </a>
                  )}
                  {githubUrl && (
                    <a
                      href={githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 hover:text-[#ECEEF2]"
                    >
                      <GithubIcon className="h-3.5 w-3.5 text-[#5C626E]" />
                      GitHub
                    </a>
                  )}
                  {linkedinUrl && (
                    <a
                      href={linkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 hover:text-[#ECEEF2]"
                    >
                      <LinkedinIcon className="h-3.5 w-3.5 text-[#5C626E]" />
                      LinkedIn
                    </a>
                  )}
                  {xUrl && (
                    <a
                      href={xUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 hover:text-[#ECEEF2]"
                    >
                      <ExternalLink className="h-3.5 w-3.5 text-[#5C626E]" />
                      X
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>

          {aggregatedSkills.length > 0 && (
            <div className="mt-7 flex flex-wrap gap-2 border-t border-white/[0.07] pt-6">
              {aggregatedSkills.map((skill) => (
                <span
                  key={skill}
                  className="rounded-lg border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 font-mono text-xs text-[#C4C9D4]"
                >
                  {skill}
                </span>
              ))}
            </div>
          )}
        </header>

        {/* Case Studies */}
        <section className="mt-16">
          <div className="mb-8 flex items-end justify-between">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#9BB0D3]">
                Proof of work
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#ECEEF2]">
                Selected Case Studies
              </h2>
            </div>
            <span className="font-mono text-xs text-[#5C626E]">
              {projects.length} published
            </span>
          </div>

          {projects.length === 0 ? (
            <div className="rounded-xl border border-dashed border-white/[0.1] bg-[#0C0E11]/60 px-6 py-14 text-center text-sm text-[#8E95A2]">
              No published case studies yet. Check back soon.
            </div>
          ) : (
            <div
              className={
                isShowcase
                  ? "grid gap-6 md:grid-cols-2"
                  : "space-y-6"
              }
            >
              {projects.map((project) => (
                <Link
                  key={project.id}
                  href={`/p/${profile.username}/${project.slug}`}
                  className={
                    isShowcase
                      ? "group flex flex-col overflow-hidden rounded-xl border border-white/[0.09] bg-[#0C0E11] transition-all hover:-translate-y-0.5 hover:border-white/[0.18]"
                      : "group grid gap-6 overflow-hidden rounded-xl border border-white/[0.09] bg-[#0C0E11] p-5 transition-colors hover:border-white/[0.18] hover:bg-[#111317] md:grid-cols-[0.9fr_1.1fr] md:p-6"
                  }
                >
                  <div
                    className={
                      isShowcase
                        ? "relative aspect-[16/9] w-full overflow-hidden border-b border-white/[0.07] bg-[#07080A]"
                        : "relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-white/[0.08] bg-[#07080A]"
                    }
                  >
                    {project.cover_image ? (
                      <Image
                        src={project.cover_image}
                        alt={project.title}
                        fill
                        sizes="(max-width: 768px) 100vw, 520px"
                        className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center font-mono text-xs text-[#5C626E]">
                        {project.category}
                      </div>
                    )}
                  </div>

                  <div className={`flex flex-col justify-between ${isShowcase ? "p-6 flex-1" : ""}`}>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="accent">{project.category}</Badge>
                        {project.is_featured && <Badge>Featured</Badge>}
                      </div>
                      <h3 className="mt-3 text-xl font-semibold tracking-tight text-[#ECEEF2] group-hover:text-[#C4D1E6]">
                        {project.title}
                      </h3>
                      <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[#8E95A2]">
                        {project.description}
                      </p>
                      {project.tech_stack?.length > 0 && (
                        <div className="mt-4 flex flex-wrap gap-1.5">
                          {project.tech_stack.slice(0, 5).map((tech) => (
                            <span
                              key={tech}
                              className="rounded-md border border-white/[0.08] bg-white/[0.03] px-2 py-0.5 font-mono text-[11px] text-[#C4C9D4]"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="mt-6 flex items-center gap-2 text-xs font-medium text-[#E4E7EE]">
                      Read case study
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* Approved Testimonials */}
        {testimonials.length > 0 && (
          <section className="mt-20">
            <div className="mb-8">
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#9BB0D3]">
                Client feedback
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#ECEEF2]">
                Approved Testimonials
              </h2>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              {testimonials.map((t) => {
                const linkedProject = projectMap.get(t.project_id);
                return (
                  <div
                    key={t.id}
                    className="flex flex-col rounded-xl border border-white/[0.09] bg-[#0C0E11] p-7"
                  >
                    <Quote className="h-5 w-5 text-[#9BB0D3]/70" />
                    <blockquote className="mt-4 text-sm leading-relaxed text-[#E4E7EE]">
                      “{t.feedback}”
                    </blockquote>
                    <div className="mt-auto pt-5 flex items-center justify-between gap-3 border-t border-white/[0.06] text-xs">
                      <div>
                        <p className="font-medium text-[#ECEEF2]">
                          {t.client_name}
                        </p>
                        <p className="text-[#8E95A2]">
                          {t.client_role}
                          {t.company ? `, ${t.company}` : ""}
                        </p>
                      </div>
                      {linkedProject && (
                        <Link
                          href={`/p/${profile.username}/${linkedProject.slug}`}
                          className="truncate text-[#C4D1E6] hover:underline max-w-[140px]"
                        >
                          {linkedProject.title}
                        </Link>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Footer attribution */}
        <footer className="mt-24 flex flex-col items-center justify-between gap-4 border-t border-white/[0.08] pt-8 sm:flex-row">
          <p className="text-xs text-[#5C626E]">
            © {new Date().getFullYear()} {profile.full_name || profile.username}
          </p>
          {showBranding && (
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-[#0C0E11] px-3 py-1.5 text-xs text-[#8E95A2] hover:border-white/[0.16] hover:text-[#ECEEF2]"
            >
              Built with <ProoflyLogo href={null} size="sm" />
            </Link>
          )}
        </footer>
      </div>
    </div>
  );
}
