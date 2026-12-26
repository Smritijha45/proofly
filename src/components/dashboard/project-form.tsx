"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  ExternalLink,
  Eye,
  Loader2,
  Plus,
  Save,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { projectSchema } from "@/lib/validators";
import { PROJECT_CATEGORIES, slugify } from "@/lib/utils";
import type { Project, ProjectStatus } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  MultiScreenshotUploader,
  SingleImageUploader,
} from "@/components/dashboard/media-uploader";

export function ProjectEditorForm({
  userId,
  username,
  initialProject,
  canCreateMore = true,
  projectLimit = 3,
}: {
  userId: string;
  username: string | null;
  initialProject?: Project;
  canCreateMore?: boolean;
  projectLimit?: number;
}) {
  const router = useRouter();
  const isEditing = Boolean(initialProject);

  const [title, setTitle] = useState(initialProject?.title ?? "");
  const [slug, setSlug] = useState(initialProject?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(isEditing);
  const [description, setDescription] = useState(initialProject?.description ?? "");
  const [category, setCategory] = useState(initialProject?.category ?? PROJECT_CATEGORIES[0]);
  const [problem, setProblem] = useState(initialProject?.problem ?? "");
  const [solution, setSolution] = useState(initialProject?.solution ?? "");
  const [implementationDetails, setImplementationDetails] = useState(
    initialProject?.implementation_details ?? ""
  );
  const [liveUrl, setLiveUrl] = useState(initialProject?.live_url ?? "");
  const [githubUrl, setGithubUrl] = useState(initialProject?.github_url ?? "");
  const [coverImage, setCoverImage] = useState<string | null>(
    initialProject?.cover_image ?? null
  );
  const [screenshots, setScreenshots] = useState<string[]>(
    initialProject?.screenshots ?? []
  );
  const [techStack, setTechStack] = useState<string[]>(
    initialProject?.tech_stack ?? []
  );
  const [techInput, setTechInput] = useState("");
  const [outcomes, setOutcomes] = useState<string[]>(initialProject?.outcomes ?? []);
  const [outcomeInput, setOutcomeInput] = useState("");
  const [isFeatured, setIsFeatured] = useState(initialProject?.is_featured ?? false);
  const [status, setStatus] = useState<ProjectStatus>(initialProject?.status ?? "draft");

  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function addTech() {
    const cleaned = techInput.trim();
    if (!cleaned) return;
    if (techStack.includes(cleaned)) {
      setTechInput("");
      return;
    }
    if (techStack.length >= 24) {
      toast.error("Maximum 24 technologies per project.");
      return;
    }
    setTechStack([...techStack, cleaned]);
    setTechInput("");
  }

  function addOutcome() {
    const cleaned = outcomeInput.trim();
    if (!cleaned) return;
    if (outcomes.length >= 12) {
      toast.error("Maximum 12 key outcomes per project.");
      return;
    }
    setOutcomes([...outcomes, cleaned]);
    setOutcomeInput("");
  }

  async function saveProject(targetStatus: ProjectStatus) {
    setError(null);

    if (!isEditing && !canCreateMore) {
      setError(`Free plan allows up to ${projectLimit} projects. Delete a draft or upgrade when Pro billing launches.`);
      return;
    }

    const payload = {
      title,
      slug: slugify(slug || title),
      description,
      problem,
      solution,
      implementation_details: implementationDetails,
      outcomes,
      tech_stack: techStack,
      cover_image: coverImage ?? "",
      screenshots,
      live_url: liveUrl,
      github_url: githubUrl,
      category,
      status: targetStatus,
      is_featured: isFeatured,
    };

    const parsed = projectSchema.safeParse(payload);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Please review the project fields.");
      return;
    }

    setSaving(true);
    try {
      const supabase = createClient();
      const dbValues = {
        user_id: userId,
        title: parsed.data.title,
        slug: parsed.data.slug,
        description: parsed.data.description,
        problem: parsed.data.problem,
        solution: parsed.data.solution,
        implementation_details: parsed.data.implementation_details,
        outcomes: parsed.data.outcomes,
        tech_stack: parsed.data.tech_stack,
        cover_image: parsed.data.cover_image || null,
        screenshots: parsed.data.screenshots,
        live_url: parsed.data.live_url || null,
        github_url: parsed.data.github_url || null,
        category: parsed.data.category,
        status: parsed.data.status,
        is_featured: parsed.data.is_featured,
      };

      if (isEditing && initialProject) {
        const { error: updateError } = await supabase
          .from("projects")
          .update(dbValues)
          .eq("id", initialProject.id)
          .eq("user_id", userId);

        if (updateError) {
          if (updateError.code === "23505") {
            setError("You already have a project using that URL slug.");
          } else {
            setError(updateError.message);
          }
          return;
        }

        setStatus(targetStatus);
        toast.success(
          targetStatus === "published" ? "Case study published." : "Changes saved."
        );
        router.refresh();
      } else {
        const { data: created, error: insertError } = await supabase
          .from("projects")
          .insert(dbValues)
          .select("id")
          .single();

        if (insertError) {
          if (insertError.code === "23505") {
            setError("You already have a project using that URL slug.");
          } else {
            setError(insertError.message);
          }
          return;
        }

        toast.success(
          targetStatus === "published"
            ? "Case study created and published."
            : "Draft saved."
        );
        router.push(`/dashboard/projects/${created.id}`);
        router.refresh();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save project.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!initialProject) return;
    setDeleting(true);
    try {
      const supabase = createClient();
      const { error: deleteError } = await supabase
        .from("projects")
        .delete()
        .eq("id", initialProject.id)
        .eq("user_id", userId);

      if (deleteError) {
        toast.error(deleteError.message);
        return;
      }

      toast.success("Project deleted.");
      router.push("/dashboard/projects");
      router.refresh();
    } catch {
      toast.error("Could not delete project.");
    } finally {
      setDeleting(false);
      setConfirmDelete(false);
    }
  }

  const publicUrl =
    isEditing && username && status === "published"
      ? `/p/${username}/${slug || initialProject?.slug}`
      : null;

  return (
    <div className="space-y-8 animate-fade-up">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            href="/dashboard/projects"
            className="inline-flex items-center gap-1.5 text-xs text-[#9298A5] hover:text-[#F5F6F8]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to projects
          </Link>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-semibold tracking-tight text-[#F5F6F8]">
              {isEditing ? "Edit case study" : "New case study"}
            </h1>
            <Badge variant={status === "published" ? "success" : "default"}>
              {status === "published" ? "Published" : "Draft"}
            </Badge>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {publicUrl && (
            <Button asChild variant="outline" size="sm">
              <Link href={publicUrl} target="_blank">
                <Eye className="h-3.5 w-3.5" />
                View live
                <ExternalLink className="h-3 w-3" />
              </Link>
            </Button>
          )}
          <Button
            type="button"
            variant="secondary"
            disabled={saving}
            onClick={() => void saveProject("draft")}
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            {status === "published" && isEditing ? "Unpublish to draft" : "Save draft"}
          </Button>
          <Button
            type="button"
            variant="accent"
            disabled={saving}
            onClick={() => void saveProject("published")}
          >
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            {status === "published" && isEditing ? "Update published" : "Publish case study"}
          </Button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-rose-400/25 bg-rose-400/10 p-4 text-sm text-rose-200"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {!isEditing && !canCreateMore && (
        <div className="rounded-xl border border-amber-400/25 bg-amber-400/10 p-4 text-sm text-amber-200">
          You have reached the Free plan limit of {projectLimit} projects. Remove an existing project to create a new one, or stay tuned for Pro billing.
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1.5fr_0.9fr] items-start">
        {/* Main narrative column */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Core details</CardTitle>
              <CardDescription className="text-xs">
                Introduce the project clearly in one sentence before diving into the engineering story.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="title">Project title</Label>
                <Input
                  id="title"
                  placeholder="e.g. Real-Time Webhook Delivery Engine"
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    if (!slugTouched) setSlug(slugify(e.target.value));
                  }}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="slug">URL slug</Label>
                  <Input
                    id="slug"
                    className="font-mono text-xs"
                    placeholder="realtime-webhook-engine"
                    value={slug}
                    onChange={(e) => {
                      setSlugTouched(true);
                      setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""));
                    }}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="category">Category</Label>
                  <select
                    id="category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="flex h-10 w-full rounded-xl border border-white/[0.1] bg-[#101216] px-3.5 text-sm text-[#F5F6F8] focus-visible:outline-none focus-visible:border-[#7C9CFF]/60"
                  >
                    {PROJECT_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat} className="bg-[#101216]">
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="description">Short description</Label>
                  <span className="font-mono text-[11px] text-[#666D79]">
                    {description.length}/360
                  </span>
                </div>
                <Textarea
                  id="description"
                  placeholder="Briefly describe what you built and why it mattered..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value.slice(0, 360))}
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Case study narrative</CardTitle>
              <CardDescription className="text-xs">
                Write like a senior engineer reviewing design trade-offs with a peer.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="problem">Problem statement</Label>
                <Textarea
                  id="problem"
                  placeholder="What bottleneck, risk, or product gap existed before you stepped in?"
                  value={problem}
                  onChange={(e) => setProblem(e.target.value)}
                  rows={5}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="solution">Solution & architecture</Label>
                <Textarea
                  id="solution"
                  placeholder="How did you design the system or workflow to solve it cleanly?"
                  value={solution}
                  onChange={(e) => setSolution(e.target.value)}
                  rows={5}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="implementation">Implementation details</Label>
                <Textarea
                  id="implementation"
                  placeholder="Share notable technical decisions, schema choices, caching, edge cases, or trade-offs..."
                  value={implementationDetails}
                  onChange={(e) => setImplementationDetails(e.target.value)}
                  rows={6}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Key outcomes</CardTitle>
              <CardDescription className="text-xs">
                Highlight factual deliverables and concrete improvements achieved.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <Input
                  placeholder="e.g. Eliminated manual CSV reconciliation across 3 providers"
                  value={outcomeInput}
                  onChange={(e) => setOutcomeInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addOutcome();
                    }
                  }}
                />
                <Button type="button" variant="secondary" onClick={addOutcome}>
                  <Plus className="h-4 w-4" />
                  Add
                </Button>
              </div>
              {outcomes.length > 0 && (
                <ul className="space-y-2">
                  {outcomes.map((item, idx) => (
                    <li
                      key={`${item}-${idx}`}
                      className="flex items-start justify-between gap-3 rounded-xl border border-white/[0.08] bg-[#101216] px-3.5 py-2.5 text-sm text-[#E4E7EE]"
                    >
                      <span>{item}</span>
                      <button
                        type="button"
                        onClick={() => setOutcomes(outcomes.filter((_, i) => i !== idx))}
                        className="text-[#666D79] hover:text-rose-300 cursor-pointer"
                        aria-label="Remove outcome"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Project screenshots</CardTitle>
              <CardDescription className="text-xs">
                Upload UI captures, architecture diagrams, or demo views.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <MultiScreenshotUploader
                userId={userId}
                value={screenshots}
                onChange={setScreenshots}
              />
            </CardContent>
          </Card>
        </div>

        {/* Side metadata column */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Cover image</CardTitle>
              <CardDescription className="text-xs">
                Displayed at the top of your case study and profile cards.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <SingleImageUploader
                bucket="project-media"
                userId={userId}
                folder="cover"
                value={coverImage}
                onChange={setCoverImage}
                label="Upload cover image"
                hint="16:9 recommended · PNG, JPG, WebP up to 10 MB"
                maxSizeMb={10}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Links & visibility</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="liveUrl">Live project URL</Label>
                <Input
                  id="liveUrl"
                  type="url"
                  placeholder="https://your-project.com"
                  value={liveUrl}
                  onChange={(e) => setLiveUrl(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="githubUrl">GitHub repository URL</Label>
                <Input
                  id="githubUrl"
                  type="url"
                  placeholder="https://github.com/you/repo"
                  value={githubUrl}
                  onChange={(e) => setGithubUrl(e.target.value)}
                />
              </div>

              <div className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-[#101216] px-4 py-3">
                <div>
                  <p className="text-sm font-medium text-[#F5F6F8]">Feature on profile</p>
                  <p className="text-xs text-[#666D79]">Pin near the top of /p/{username || "you"}</p>
                </div>
                <Switch
                  checked={isFeatured}
                  onCheckedChange={setIsFeatured}
                  aria-label="Feature project on profile"
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Technologies used</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex gap-2">
                <Input
                  placeholder="e.g. TypeScript"
                  value={techInput}
                  onChange={(e) => setTechInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addTech();
                    }
                  }}
                />
                <Button type="button" variant="secondary" size="default" onClick={addTech}>
                  Add
                </Button>
              </div>
              {techStack.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {techStack.map((tech) => (
                    <span
                      key={tech}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.1] bg-[#101216] px-2.5 py-1 font-mono text-xs text-[#D6DAE2]"
                    >
                      {tech}
                      <button
                        type="button"
                        onClick={() => setTechStack(techStack.filter((t) => t !== tech))}
                        className="text-[#666D79] hover:text-[#F5F6F8] cursor-pointer"
                        aria-label={`Remove ${tech}`}
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {isEditing && (
            <Card className="border-rose-400/15">
              <CardHeader>
                <CardTitle className="text-rose-200">Danger zone</CardTitle>
                <CardDescription className="text-xs">
                  Deleting this project also removes its linked testimonial requests.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button
                  type="button"
                  variant="destructive"
                  className="w-full"
                  onClick={() => setConfirmDelete(true)}
                >
                  <Trash2 className="h-4 w-4" />
                  Delete project
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      <Dialog open={confirmDelete} onOpenChange={setConfirmDelete}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete this project?</DialogTitle>
            <DialogDescription>
              This permanently removes <span className="text-[#F5F6F8] font-medium">{title}</span> and any testimonials attached to it. This cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setConfirmDelete(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDelete} disabled={deleting}>
              {deleting && <Loader2 className="h-4 w-4 animate-spin" />}
              Yes, delete project
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
