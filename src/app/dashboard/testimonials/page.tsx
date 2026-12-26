import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { requireAuthenticatedContext } from "@/lib/auth";
import type { Project, Testimonial, TestimonialRequest } from "@/lib/types";
import { TestimonialsManager } from "@/components/dashboard/testimonials-manager";

export const metadata: Metadata = {
  title: "Testimonials",
};

export default async function TestimonialsPage() {
  const ctx = await requireAuthenticatedContext();
  if (!ctx.configured || !ctx.user) return null;

  const supabase = await createClient();

  const [projectsRes, requestsRes, testimonialsRes] = await Promise.all([
    supabase
      .from("projects")
      .select("id, title, slug, status")
      .eq("user_id", ctx.user.id)
      .order("updated_at", { ascending: false }),
    supabase
      .from("testimonial_requests")
      .select(
        "id, user_id, project_id, client_name, client_email, expires_at, submitted_at, revoked_at, created_at, project:projects(id, title, slug)"
      )
      .eq("user_id", ctx.user.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("testimonials")
      .select(
        "id, user_id, project_id, request_id, client_name, client_role, company, client_email, feedback, status, created_at, updated_at, project:projects(id, title, slug)"
      )
      .eq("user_id", ctx.user.id)
      .order("created_at", { ascending: false }),
  ]);

  const projects = (projectsRes.data ?? []) as Pick<
    Project,
    "id" | "title" | "slug" | "status"
  >[];

  // Normalize Supabase relation array/object shape cleanly
  const normalizeProject = (raw: unknown) => {
    const val = Array.isArray(raw) ? raw[0] : raw;
    if (val && typeof val === "object" && "id" in val) {
      return val as Pick<Project, "id" | "title" | "slug">;
    }
    return undefined;
  };

  const requests = (requestsRes.data ?? []).map((row) => ({
    ...row,
    project: normalizeProject(row.project),
  })) as TestimonialRequest[];

  const testimonials = (testimonialsRes.data ?? []).map((row) => ({
    ...row,
    project: normalizeProject(row.project),
  })) as Testimonial[];

  return (
    <TestimonialsManager
      userId={ctx.user.id}
      projects={projects}
      initialRequests={requests}
      initialTestimonials={testimonials}
    />
  );
}
