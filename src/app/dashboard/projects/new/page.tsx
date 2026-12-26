import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { requireAuthenticatedContext } from "@/lib/auth";
import { FREE_PROJECT_LIMIT } from "@/lib/utils";
import { ProjectEditorForm } from "@/components/dashboard/project-form";

export const metadata: Metadata = {
  title: "New Case Study",
};

export default async function NewProjectPage() {
  const ctx = await requireAuthenticatedContext();
  if (!ctx.configured || !ctx.user) return null;

  const supabase = await createClient();
  const { count } = await supabase
    .from("projects")
    .select("id", { count: "exact", head: true })
    .eq("user_id", ctx.user.id);

  const plan = ctx.profile?.plan ?? "free";
  const canCreateMore = plan === "pro" || (count ?? 0) < FREE_PROJECT_LIMIT;

  return (
    <ProjectEditorForm
      userId={ctx.user.id}
      username={ctx.profile?.username ?? null}
      canCreateMore={canCreateMore}
      projectLimit={FREE_PROJECT_LIMIT}
    />
  );
}
