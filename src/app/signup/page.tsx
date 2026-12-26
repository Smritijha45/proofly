import Link from "next/link";
import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/auth-shell";
import { SignupForm } from "@/components/auth/signup-form";
import { isSupabaseConfigured } from "@/lib/env";

export const metadata: Metadata = {
  title: "Sign up",
  description: "Create your Proofly proof-of-work profile.",
};

export const dynamic = "force-dynamic";

export default function SignupPage() {
  const configured = isSupabaseConfigured();

  return (
    <AuthShell
      title="Create your Proofly"
      subtitle="Start free with up to 3 structured case studies and secure testimonial links."
      footer={
        <>
          Already have an account?{" "}
          <Link href="/login" className="font-medium text-[#A9B9FF] hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      <SignupForm configured={configured} />
    </AuthShell>
  );
}
