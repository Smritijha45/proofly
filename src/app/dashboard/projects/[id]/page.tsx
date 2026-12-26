import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { requireAuthenticatedContext } from "@/lib/auth";
import type { Project } from "@/lib/types";
import { ProjectEditorForm } from "@/components/dashboard/project-form";

export const metadata: Metadata = {
  title: "Edit Case Study",
};

export default async function EditProjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const ctx = await requireAuthenticatedContext();
  if (!ctx.configured || !ctx.user) return null;

  const supabase = await createClient();
  const { data } = await supabase
    .from("projects")
    .select("*")
    .eq("id", id)
    .eq("user_id", ctx.user.id)
    .maybeSingle();

  if (!data) notFound();

  return (
    <ProjectEditorForm
      userId={ctx.user.id}
      username={ctx.profile?.username ?? null}
      initialProject={data as Project}
    />
  );
}
