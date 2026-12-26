import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/auth-shell";
import { OnboardingForm } from "@/components/auth/onboarding-form";
import { SetupRequired } from "@/components/shared/setup-required";
import { getServerSessionContext } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Set up your profile",
};

export const dynamic = "force-dynamic";

export default async function OnboardingPage() {
  const ctx = await getServerSessionContext();

  if (!ctx.configured) {
    return <SetupRequired title="Configure Supabase to create your profile" />;
  }

  if (!ctx.user) {
    redirect("/login?next=/onboarding");
  }

  if (ctx.profile?.onboarding_completed && ctx.profile.username) {
    redirect("/dashboard");
  }

  const userFullName =
    (typeof ctx.user.user_metadata?.full_name === "string"
      ? ctx.user.user_metadata.full_name
      : "") || "";

  return (
    <AuthShell
      title="Set up your proof profile"
      subtitle="Claim your public URL and introduce yourself to future clients and hiring teams."
    >
      <OnboardingForm
        userId={ctx.user.id}
        initialProfile={ctx.profile}
        userFullName={userFullName}
      />
    </AuthShell>
  );
}
