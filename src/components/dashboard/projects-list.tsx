"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  ExternalLink,
  FolderKanban,
  Globe,
  Loader2,
  Pencil,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { formatRelativeTime } from "@/lib/utils";
import type { Project } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/shared/empty-state";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type FilterStatus = "all" | "published" | "draft";

export function ProjectsList({
  userId,
  username,
  initialProjects,
}: {
  userId: string;
  username: string | null;
  initialProjects: Project[];
}) {
  const router = useRouter();
  const [projects, setProjects] = useState<Project[]>(initialProjects);
  const [filter, setFilter] = useState<FilterStatus>("all");
  const [query, setQuery] = useState("");
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Project | null>(null);
  const [deleting, setDeleting] = useState(false);

  const filtered = projects.filter((project) => {
    if (filter !== "all" && project.status !== filter) return false;
    if (!query.trim()) return true;
    const q = query.trim().toLowerCase();
    return (
      project.title.toLowerCase().includes(q) ||
      project.category.toLowerCase().includes(q) ||
      project.tech_stack.some((t) => t.toLowerCase().includes(q))
    );
  });

  async function toggleStatus(project: Project) {
    const nextStatus = project.status === "published" ? "draft" : "published";
    setTogglingId(project.id);
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from("projects")
        .update({ status: nextStatus })
        .eq("id", project.id)
        .eq("user_id", userId);

      if (error) {
        toast.error(error.message);
        return;
      }

      setProjects((prev) =>
        prev.map((p) => (p.id === project.id ? { ...p, status: nextStatus } : p))
      );
      toast.success(
        nextStatus === "published" ? "Project published." : "Moved back to drafts."
      );
      router.refresh();
    } catch {
      toast.error("Could not update project status.");
    } finally {
      setTogglingId(null);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from("projects")
        .delete()
        .eq("id", deleteTarget.id)
        .eq("user_id", userId);

      if (error) {
        toast.error(error.message);
        return;
      }

      setProjects((prev) => prev.filter((p) => p.id !== deleteTarget.id));
      toast.success("Project deleted.");
      router.refresh();
    } catch {
      toast.error("Could not delete project.");
    } finally {
      setDeleting(false);
      setDeleteTarget(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="inline-flex items-center gap-1 rounded-xl border border-white/[0.08] bg-[#101216] p-1">
          {(["all", "published", "draft"] as FilterStatus[]).map((statusKey) => (
            <button
              key={statusKey}
              type="button"
              onClick={() => setFilter(statusKey)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium capitalize transition-colors cursor-pointer ${
                filter === statusKey
                  ? "bg-[#1B1F27] text-[#F5F6F8]"
                  : "text-[#9298A5] hover:text-[#F5F6F8]"
              }`}
            >
              {statusKey}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#666D79]" />
          <Input
            placeholder="Search projects or stack..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="h-9 pl-9 text-xs"
          />
        </div>
      </div>

      {projects.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title="No case studies yet"
          description="Create your first project to explain the problem you solved, architecture decisions, and technologies used."
          action={
            <Button asChild>
              <Link href="/dashboard/projects/new">
                <Plus className="h-4 w-4" />
                Create your first project
              </Link>
            </Button>
          }
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Search}
          title="No matching projects"
          description="Try clearing your search term or switching the status filter."
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((project) => (
            <div
              key={project.id}
              className="group flex flex-col overflow-hidden rounded-2xl border border-white/[0.09] bg-[#15181E] transition-colors hover:border-white/[0.16]"
            >
              <Link
                href={`/dashboard/projects/${project.id}`}
                className="relative aspect-[16/9] w-full overflow-hidden border-b border-white/[0.07] bg-[#0B0D11]"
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
                  <div className="flex h-full items-center justify-center text-xs text-[#666D79]">
                    No cover image uploaded
                  </div>
                )}
              </Link>

              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-[#A9B9FF]">
                    {project.category}
                  </span>
                  <Badge
                    variant={project.status === "published" ? "success" : "default"}
                  >
                    {project.status === "published" ? "Published" : "Draft"}
                  </Badge>
                </div>

                <Link
                  href={`/dashboard/projects/${project.id}`}
                  className="mt-2.5 text-lg font-semibold tracking-tight text-[#F5F6F8] hover:text-[#A9B9FF]"
                >
                  {project.title}
                </Link>
                <p className="mt-1.5 line-clamp-2 text-sm text-[#9298A5]">
                  {project.description}
                </p>

                {project.tech_stack.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {project.tech_stack.slice(0, 4).map((tech) => (
                      <span
                        key={tech}
                        className="rounded-md border border-white/[0.08] bg-[#101216] px-2 py-0.5 font-mono text-[11px] text-[#C4C9D4]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                )}

                <div className="mt-auto pt-5 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] text-xs">
                  <span className="text-[#666D79]">
                    Updated {formatRelativeTime(project.updated_at)}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <Button
                      variant="ghost"
                      size="sm"
                      disabled={togglingId === project.id}
                      onClick={() => void toggleStatus(project)}
                    >
                      {togglingId === project.id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Globe className="h-3.5 w-3.5" />
                      )}
                      {project.status === "published" ? "Unpublish" : "Publish"}
                    </Button>
                    {project.status === "published" && username && (
                      <Button asChild variant="ghost" size="icon">
                        <Link
                          href={`/p/${username}/${project.slug}`}
                          target="_blank"
                          aria-label="Open public case study"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </Link>
                      </Button>
                    )}
                    <Button asChild variant="ghost" size="icon">
                      <Link
                        href={`/dashboard/projects/${project.id}`}
                        aria-label="Edit project"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </Link>
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setDeleteTarget(project)}
                      aria-label="Delete project"
                      className="hover:text-rose-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete project?</DialogTitle>
            <DialogDescription>
              This permanently removes{" "}
              <span className="font-medium text-[#F5F6F8]">
                {deleteTarget?.title}
              </span>{" "}
              and any attached testimonials.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setDeleteTarget(null)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              disabled={deleting}
              onClick={() => void confirmDelete()}
            >
              {deleting && <Loader2 className="h-4 w-4 animate-spin" />}
              Delete project
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
