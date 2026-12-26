import Link from "next/link";
import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/auth-shell";
import { SignupForm } from "@/components/auth/signup-form";
import { isSupabaseConfigured } from "@/lib/env";

export const metadata: Metadata = {
  title: "Sign up",
  description: "Create your Proofly proof-of-work workspace.",
};

export const dynamic = "force-dynamic";

export default function SignupPage() {
  const configured = isSupabaseConfigured();

  return (
    <AuthShell
      title="Create your Proofly"
      subtitle="Publish structured case studies and collect client-approved feedback."
      footer={
        <>
          Already have an account?{" "}
          <Link href="/login" className="font-medium text-[#ECEEF2] underline-offset-4 hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      <SignupForm configured={configured} />
    </AuthShell>
  );
}
