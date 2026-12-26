import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/auth/login-form";
import { isSupabaseConfigured } from "@/lib/env";

export const metadata: Metadata = {
  title: "Login",
  description: "Sign in to your Proofly workspace.",
};

export const dynamic = "force-dynamic";

export default function LoginPage() {
  const configured = isSupabaseConfigured();

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to manage your case studies and client testimonials."
      footer={
        <>
          New to Proofly?{" "}
          <Link href="/signup" className="font-medium text-[#A9B9FF] hover:underline">
            Create an account
          </Link>
        </>
      }
    >
      <Suspense fallback={<div className="h-48 animate-pulse rounded-xl bg-white/[0.04]" />}>
        <LoginForm configured={configured} />
      </Suspense>
    </AuthShell>
  );
}
