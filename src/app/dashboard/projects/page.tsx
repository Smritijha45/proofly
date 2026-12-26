import Link from "next/link";
import type { Metadata } from "next";
import { Plus } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { requireAuthenticatedContext } from "@/lib/auth";
import { FREE_PROJECT_LIMIT } from "@/lib/utils";
import type { Project } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { ProjectsList } from "@/components/dashboard/projects-list";

export const metadata: Metadata = {
  title: "My Projects",
};

export default async function ProjectsPage() {
  const ctx = await requireAuthenticatedContext();
  if (!ctx.configured || !ctx.user) return null;

  const supabase = await createClient();
  const { data } = await supabase
    .from("projects")
    .select("*")
    .eq("user_id", ctx.user.id)
    .order("updated_at", { ascending: false });

  const projects = (data ?? []) as Project[];
  const plan = ctx.profile?.plan ?? "free";
  const atFreeLimit = plan === "free" && projects.length >= FREE_PROJECT_LIMIT;

  return (
    <div className="space-y-8 animate-fade-up">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#666D79]">
            Case studies
          </p>
          <h1 className="mt-1.5 text-2xl font-semibold tracking-tight text-[#F5F6F8] sm:text-3xl">
            My Projects
          </h1>
          <p className="mt-1 text-sm text-[#9298A5]">
            {plan === "free"
              ? `${projects.length} of ${FREE_PROJECT_LIMIT} case studies used on the Free plan.`
              : `${projects.length} case studies in your workspace.`}
          </p>
        </div>

        <Button asChild disabled={atFreeLimit}>
          <Link href="/dashboard/projects/new">
            <Plus className="h-4 w-4" />
            New project
          </Link>
        </Button>
      </div>

      <ProjectsList
        userId={ctx.user.id}
        username={ctx.profile?.username ?? null}
        initialProjects={projects}
      />
    </div>
  );
}
