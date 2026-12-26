"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Ban,
  Check,
  Copy,
  Link2,
  Loader2,
  MessageSquareQuote,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { formatDate } from "@/lib/utils";
import type {
  Project,
  Testimonial,
  TestimonialRequest,
  TestimonialStatus,
} from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EmptyState } from "@/components/shared/empty-state";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export function TestimonialsManager({
  userId,
  projects,
  initialRequests,
  initialTestimonials,
}: {
  userId: string;
  projects: Pick<Project, "id" | "title" | "slug" | "status">[];
  initialRequests: TestimonialRequest[];
  initialTestimonials: Testimonial[];
}) {
  const router = useRouter();
  const [requests, setRequests] = useState<TestimonialRequest[]>(initialRequests);
  const [testimonials, setTestimonials] = useState<Testimonial[]>(initialTestimonials);

  const [createOpen, setCreateOpen] = useState(false);
  const [selectedProjectId, setSelectedProjectId] = useState(projects[0]?.id ?? "");
  const [clientName, setClientName] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [expiresInDays, setExpiresInDays] = useState(14);
  const [creating, setCreating] = useState(false);

  const [generatedUrl, setGeneratedUrl] = useState<string | null>(null);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [nowMs] = useState<number>(() => Date.now());

  const pendingItems = testimonials.filter((t) => t.status === "pending");
  const approvedItems = testimonials.filter((t) => t.status === "approved");
  const rejectedItems = testimonials.filter((t) => t.status === "rejected");

  async function handleCreateRequest(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedProjectId) {
      toast.error("Create a project first before requesting a testimonial.");
      return;
    }

    setCreating(true);
    try {
      const res = await fetch("/api/testimonials/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          project_id: selectedProjectId,
          client_name: clientName,
          client_email: clientEmail,
          expires_in_days: expiresInDays,
        }),
      });
      const json = (await res.json()) as {
        error?: string;
        request?: TestimonialRequest;
        shareUrl?: string;
      };

      if (!res.ok || !json.request || !json.shareUrl) {
        toast.error(json.error ?? "Could not generate link.");
        return;
      }

      setRequests((prev) => [json.request!, ...prev]);
      setGeneratedUrl(json.shareUrl);
      setCopiedUrl(false);
      setClientName("");
      setClientEmail("");
      setCreateOpen(false);
      toast.success("Secure one-time link created.");
      router.refresh();
    } catch {
      toast.error("Network error creating link.");
    } finally {
      setCreating(false);
    }
  }

  async function copyLink(url: string) {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedUrl(true);
      toast.success("Link copied to clipboard.");
      setTimeout(() => setCopiedUrl(false), 2000);
    } catch {
      toast.error("Could not copy automatically. Please select and copy the URL.");
    }
  }

  async function updateTestimonialStatus(id: string, status: TestimonialStatus) {
    setBusyId(id);
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from("testimonials")
        .update({ status })
        .eq("id", id)
        .eq("user_id", userId);

      if (error) {
        toast.error(error.message);
        return;
      }

      setTestimonials((prev) =>
        prev.map((t) => (t.id === id ? { ...t, status } : t))
      );
      toast.success(
        status === "approved"
          ? "Testimonial approved and published."
          : status === "rejected"
            ? "Testimonial rejected."
            : "Moved to pending review."
      );
      router.refresh();
    } catch {
      toast.error("Could not update testimonial.");
    } finally {
      setBusyId(null);
    }
  }

  async function deleteTestimonial(id: string) {
    setBusyId(id);
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from("testimonials")
        .delete()
        .eq("id", id)
        .eq("user_id", userId);

      if (error) {
        toast.error(error.message);
        return;
      }

      setTestimonials((prev) => prev.filter((t) => t.id !== id));
      toast.success("Testimonial deleted.");
      router.refresh();
    } catch {
      toast.error("Could not delete testimonial.");
    } finally {
      setBusyId(null);
    }
  }

  async function revokeRequest(id: string) {
    setBusyId(id);
    try {
      const supabase = createClient();
      const revokedAt = new Date().toISOString();
      const { error } = await supabase
        .from("testimonial_requests")
        .update({ revoked_at: revokedAt })
        .eq("id", id)
        .eq("user_id", userId);

      if (error) {
        toast.error(error.message);
        return;
      }

      setRequests((prev) =>
        prev.map((r) => (r.id === id ? { ...r, revoked_at: revokedAt } : r))
      );
      toast.success("Request link revoked.");
    } catch {
      toast.error("Could not revoke link.");
    } finally {
      setBusyId(null);
    }
  }

  async function deleteRequest(id: string) {
    setBusyId(id);
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from("testimonial_requests")
        .delete()
        .eq("id", id)
        .eq("user_id", userId);

      if (error) {
        toast.error(error.message);
        return;
      }

      setRequests((prev) => prev.filter((r) => r.id !== id));
      toast.success("Request removed.");
    } catch {
      toast.error("Could not delete request.");
    } finally {
      setBusyId(null);
    }
  }

  function renderTestimonialCards(items: Testimonial[], emptyTitle: string, emptyDesc: string) {
    if (items.length === 0) {
      return <EmptyState icon={MessageSquareQuote} title={emptyTitle} description={emptyDesc} />;
    }

    return (
      <div className="space-y-4">
        {items.map((item) => (
          <div
            key={item.id}
            className="rounded-xl border border-white/[0.09] bg-[#111317] p-6"
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-semibold text-[#ECEEF2]">
                    {item.client_name}
                  </span>
                  <span className="text-xs text-[#8E95A2]">
                    {item.client_role}
                    {item.company ? ` · ${item.company}` : ""}
                  </span>
                </div>
                <p className="mt-1 text-xs text-[#5C626E]">
                  Project:{" "}
                  <span className="text-[#C4D1E6]">
                    {item.project?.title || "Case study"}
                  </span>{" "}
                  · Submitted {formatDate(item.created_at)}
                </p>
              </div>
              <Badge
                variant={
                  item.status === "approved"
                    ? "success"
                    : item.status === "rejected"
                      ? "danger"
                      : "warning"
                }
              >
                {item.status}
              </Badge>
            </div>

            <blockquote className="mt-4 rounded-xl border border-white/[0.07] bg-[#0C0E11] p-4 text-sm leading-relaxed text-[#E4E7EE]">
              “{item.feedback}”
            </blockquote>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs text-[#5C626E]">
                {item.client_email ? (
                  <span>Private email: {item.client_email}</span>
                ) : (
                  <span>No email provided</span>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {item.status !== "approved" && (
                  <Button
                    size="sm"
                    variant="accent"
                    disabled={busyId === item.id}
                    onClick={() => void updateTestimonialStatus(item.id, "approved")}
                  >
                    {busyId === item.id ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Check className="h-3.5 w-3.5" />
                    )}
                    Approve
                  </Button>
                )}
                {item.status !== "rejected" && (
                  <Button
                    size="sm"
                    variant="secondary"
                    disabled={busyId === item.id}
                    onClick={() => void updateTestimonialStatus(item.id, "rejected")}
                  >
                    <X className="h-3.5 w-3.5" />
                    Reject
                  </Button>
                )}
                <Button
                  size="icon"
                  variant="ghost"
                  disabled={busyId === item.id}
                  onClick={() => void deleteTestimonial(item.id)}
                  className="hover:text-rose-300"
                  aria-label="Delete testimonial"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-up">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#5C626E]">
            Client proof
          </p>
          <h1 className="mt-1.5 text-2xl font-semibold tracking-tight text-[#ECEEF2] sm:text-3xl">
            Testimonials
          </h1>
          <p className="mt-1 text-sm text-[#8E95A2]">
            Generate one-time request links for clients and approve feedback before it appears publicly.
          </p>
        </div>

        <Button onClick={() => setCreateOpen(true)} disabled={projects.length === 0}>
          <Plus className="h-4 w-4" />
          New request link
        </Button>
      </div>

      {projects.length === 0 && (
        <div className="rounded-xl border border-amber-400/25 bg-amber-400/10 p-4 text-sm text-amber-200 flex flex-wrap items-center justify-between gap-3">
          <span>Create at least one project before requesting client testimonials.</span>
          <Button asChild size="sm" variant="secondary">
            <Link href="/dashboard/projects/new">Create project</Link>
          </Button>
        </div>
      )}

      {/* One-time generated URL banner */}
      {generatedUrl && (
        <div className="rounded-xl border border-[#9BB0D3]/35 bg-[#9BB0D3]/[0.08] p-5 space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-[#ECEEF2]">
                Copy your one-time testimonial link now
              </p>
              <p className="mt-1 text-xs text-[#C4C9D4]">
                For security, Proofly stores only a SHA-256 hash of this token. This raw link will not be shown again once dismissed.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setGeneratedUrl(null)}
              className="rounded-lg p-1 text-[#8E95A2] hover:bg-white/[0.06] hover:text-[#ECEEF2] cursor-pointer"
              aria-label="Dismiss link banner"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              readOnly
              value={generatedUrl}
              className="h-10 flex-1 rounded-xl border border-white/[0.12] bg-[#0B0D11] px-3.5 font-mono text-xs text-[#E4E7EE] focus:outline-none"
            />
            <Button variant="accent" onClick={() => void copyLink(generatedUrl)}>
              {copiedUrl ? (
                <>
                  <Check className="h-4 w-4" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  Copy link
                </>
              )}
            </Button>
          </div>
        </div>
      )}

      <Tabs defaultValue="pending">
        <TabsList>
          <TabsTrigger value="pending">Pending ({pendingItems.length})</TabsTrigger>
          <TabsTrigger value="approved">Approved ({approvedItems.length})</TabsTrigger>
          <TabsTrigger value="rejected">Rejected ({rejectedItems.length})</TabsTrigger>
          <TabsTrigger value="links">Request links ({requests.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="pending">
          {renderTestimonialCards(
            pendingItems,
            "No pending testimonials",
            "Client submissions waiting for your approval will appear here."
          )}
        </TabsContent>

        <TabsContent value="approved">
          {renderTestimonialCards(
            approvedItems,
            "No approved testimonials yet",
            "Approve client feedback to showcase it on your case study pages and public profile."
          )}
        </TabsContent>

        <TabsContent value="rejected">
          {renderTestimonialCards(
            rejectedItems,
            "No rejected submissions",
            "Submissions you decline stay hidden from public view."
          )}
        </TabsContent>

        <TabsContent value="links">
          {requests.length === 0 ? (
            <EmptyState
              icon={Link2}
              title="No request links yet"
              description="Generate a secure one-time link to invite a client to review a finished project."
              action={
                projects.length > 0 ? (
                  <Button onClick={() => setCreateOpen(true)}>
                    <Plus className="h-4 w-4" />
                    Create request link
                  </Button>
                ) : undefined
              }
            />
          ) : (
            <div className="overflow-hidden rounded-xl border border-white/[0.09] bg-[#111317]">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-white/[0.07] bg-[#0C0E11] text-[11px] uppercase tracking-wider text-[#5C626E]">
                    <tr>
                      <th className="px-5 py-3 font-medium">Client</th>
                      <th className="px-5 py-3 font-medium">Project</th>
                      <th className="px-5 py-3 font-medium">Status</th>
                      <th className="px-5 py-3 font-medium">Expires</th>
                      <th className="px-5 py-3 font-medium text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06]">
                    {requests.map((req) => {
                      const expired = new Date(req.expires_at).getTime() <= nowMs;
                      const statusLabel = req.submitted_at
                        ? "Submitted"
                        : req.revoked_at
                          ? "Revoked"
                          : expired
                            ? "Expired"
                            : "Active";
                      const badgeVariant = req.submitted_at
                        ? "success"
                        : req.revoked_at || expired
                          ? "danger"
                          : "accent";

                      return (
                        <tr key={req.id} className="hover:bg-white/[0.02]">
                          <td className="px-5 py-4">
                            <p className="font-medium text-[#ECEEF2]">{req.client_name}</p>
                            {req.client_email && (
                              <p className="text-xs text-[#5C626E]">{req.client_email}</p>
                            )}
                          </td>
                          <td className="px-5 py-4 text-xs text-[#C4C9D4]">
                            {req.project?.title || "Project"}
                          </td>
                          <td className="px-5 py-4">
                            <Badge variant={badgeVariant}>{statusLabel}</Badge>
                          </td>
                          <td className="px-5 py-4 font-mono text-xs text-[#8E95A2]">
                            {formatDate(req.expires_at)}
                          </td>
                          <td className="px-5 py-4 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              {statusLabel === "Active" && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  disabled={busyId === req.id}
                                  onClick={() => void revokeRequest(req.id)}
                                >
                                  <Ban className="h-3.5 w-3.5" />
                                  Revoke
                                </Button>
                              )}
                              <Button
                                variant="ghost"
                                size="icon"
                                disabled={busyId === req.id}
                                onClick={() => void deleteRequest(req.id)}
                                className="hover:text-rose-300"
                                aria-label="Delete request"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </TabsContent>
      </Tabs>

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create testimonial request link</DialogTitle>
            <DialogDescription>
              Generates a cryptographically random one-time link hashed with SHA-256.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCreateRequest} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="reqProject">Project</Label>
              <select
                id="reqProject"
                value={selectedProjectId}
                onChange={(e) => setSelectedProjectId(e.target.value)}
                className="flex h-9.5 w-full rounded-lg border border-white/[0.09] bg-[#0C0E11] px-3 text-sm text-[#ECEEF2] transition-colors focus-visible:outline-none focus-visible:border-white/[0.26] focus-visible:ring-2 focus-visible:ring-[#9BB0D3]/18"
                required
              >
                {projects.map((p) => (
                  <option key={p.id} value={p.id} className="bg-[#0C0E11]">
                    {p.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="reqClientName">Client name</Label>
              <Input
                id="reqClientName"
                placeholder="Jordan Patel"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="reqClientEmail">Client email (optional, private reference)</Label>
              <Input
                id="reqClientEmail"
                type="email"
                placeholder="jordan@company.com"
                value={clientEmail}
                onChange={(e) => setClientEmail(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="reqExpiry">Link expiration</Label>
              <select
                id="reqExpiry"
                value={expiresInDays}
                onChange={(e) => setExpiresInDays(Number(e.target.value))}
                className="flex h-9.5 w-full rounded-lg border border-white/[0.09] bg-[#0C0E11] px-3 text-sm text-[#ECEEF2] transition-colors focus-visible:outline-none focus-visible:border-white/[0.26] focus-visible:ring-2 focus-visible:ring-[#9BB0D3]/18"
              >
                <option value={7} className="bg-[#0C0E11]">7 days</option>
                <option value={14} className="bg-[#0C0E11]">14 days</option>
                <option value={30} className="bg-[#0C0E11]">30 days</option>
                <option value={60} className="bg-[#0C0E11]">60 days</option>
              </select>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="secondary"
                onClick={() => setCreateOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" variant="accent" disabled={creating}>
                {creating && <Loader2 className="h-4 w-4 animate-spin" />}
                Generate link
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
