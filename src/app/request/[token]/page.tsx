import Link from "next/link";
import type { Metadata } from "next";
import { AlertTriangle, CheckCircle2, Clock, Lock } from "lucide-react";
import { isAdminSupabaseConfigured } from "@/lib/env";
import { createAdminClient } from "@/lib/supabase/admin";
import { hashToken, isValidTokenFormat } from "@/lib/security";
import { ProoflyLogo } from "@/components/shared/logo";
import { SetupRequired } from "@/components/shared/setup-required";
import { Button } from "@/components/ui/button";
import { ClientTestimonialForm } from "@/components/testimonials/client-submission-form";

export const metadata: Metadata = {
  title: "Share Project Feedback",
  robots: { index: false, follow: false },
};

function isRequestExpired(expiresAt: string): boolean {
  return new Date(expiresAt).getTime() <= Date.now();
}

function StatusCard({
  icon: Icon,
  iconColor,
  title,
  description,
}: {
  icon: typeof AlertTriangle;
  iconColor: string;
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-2xl border border-white/[0.1] bg-[#101216] p-8 text-center">
      <div
        className={`mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-white/[0.1] bg-[#1B1F27] ${iconColor}`}
      >
        <Icon className="h-5 w-5" />
      </div>
      <h1 className="text-xl font-semibold text-[#F5F6F8]">{title}</h1>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#9298A5]">
        {description}
      </p>
      <div className="mt-7">
        <Button asChild variant="secondary">
          <Link href="/">Visit Proofly</Link>
        </Button>
      </div>
    </div>
  );
}

export default async function RequestTestimonialPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  if (!isAdminSupabaseConfigured()) {
    return <SetupRequired title="Configure Supabase service role for request links" />;
  }

  const { token } = await params;

  let content: React.ReactNode;

  if (!isValidTokenFormat(token)) {
    content = (
      <StatusCard
        icon={AlertTriangle}
        iconColor="text-rose-300"
        title="Invalid request link"
        description="This testimonial link appears malformed. Double-check the URL you received or request a new link."
      />
    );
  } else {
    const admin = createAdminClient();
    const tokenHash = hashToken(token);

    const { data: reqRow } = await admin
      .from("testimonial_requests")
      .select("id, client_name, expires_at, submitted_at, revoked_at, project_id, user_id")
      .eq("token_hash", tokenHash)
      .maybeSingle();

    if (!reqRow) {
      content = (
        <StatusCard
          icon={AlertTriangle}
          iconColor="text-rose-300"
          title="Link not found"
          description="This testimonial request link does not exist or has been deleted."
        />
      );
    } else if (reqRow.revoked_at) {
      content = (
        <StatusCard
          icon={Lock}
          iconColor="text-amber-200"
          title="Link revoked"
          description="The project owner has closed this testimonial request link."
        />
      );
    } else if (reqRow.submitted_at) {
      content = (
        <StatusCard
          icon={CheckCircle2}
          iconColor="text-emerald-300"
          title="Already submitted"
          description="Feedback has already been recorded with this one-time link. Thank you for contributing!"
        />
      );
    } else if (isRequestExpired(reqRow.expires_at)) {
      content = (
        <StatusCard
          icon={Clock}
          iconColor="text-amber-200"
          title="Link expired"
          description="This request link has expired for security reasons. Please ask the project owner to send a fresh link."
        />
      );
    } else {
      const [{ data: project }, { data: owner }] = await Promise.all([
        admin
          .from("projects")
          .select("title")
          .eq("id", reqRow.project_id)
          .maybeSingle(),
        admin
          .from("profiles")
          .select("full_name, username")
          .eq("id", reqRow.user_id)
          .maybeSingle(),
      ]);

      const projectTitle = project?.title || "your project";
      const ownerName = owner?.full_name || owner?.username || "the creator";

      content = (
        <div className="rounded-2xl border border-white/[0.1] bg-[#101216]/90 p-7 sm:p-9 shadow-[0_32px_90px_-32px_rgba(0,0,0,0.9)] backdrop-blur-xl">
          <div className="mb-7">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#7C9CFF]/30 bg-[#7C9CFF]/10 px-2.5 py-0.5 text-[11px] font-medium text-[#A9B9FF]">
              <Lock className="h-3 w-3" />
              Secure one-time link
            </span>
            <h1 className="mt-4 text-2xl font-semibold tracking-tight text-[#F5F6F8] sm:text-3xl">
              Share feedback on{" "}
              <span className="font-serif italic font-normal text-[#A9B9FF]">
                {projectTitle}
              </span>
            </h1>
            <p className="mt-2 text-sm text-[#9298A5]">
              {ownerName} invited you to leave a short client testimonial. No account is required.
            </p>
          </div>

          <ClientTestimonialForm
            token={token}
            defaultName={reqRow.client_name || ""}
            projectTitle={projectTitle}
            ownerName={ownerName}
          />
        </div>
      );
    }
  }

  return (
    <div className="relative min-h-screen bg-[#08090B] flex flex-col justify-between px-6 py-10">
      <div className="pointer-events-none absolute inset-0 hero-glow opacity-60" />

      <div className="relative mx-auto flex w-full max-w-2xl items-center justify-center">
        <ProoflyLogo href="/" size="sm" />
      </div>

      <main className="relative mx-auto my-12 w-full max-w-xl">{content}</main>

      <div className="relative text-center text-xs text-[#666D79]">
        Powered by Proofly · Show the work. Not just the words.
      </div>
    </div>
  );
}
