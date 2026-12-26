import Link from "next/link";
import { ProoflyLogo } from "@/components/shared/logo";

export function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  return (
    <div className="relative min-h-screen bg-[#08090B] flex flex-col justify-between px-6 py-10">
      <div className="pointer-events-none absolute inset-0 hero-glow opacity-70" />

      <div className="relative mx-auto flex w-full max-w-6xl items-center justify-between">
        <ProoflyLogo href="/" />
        <Link
          href="/"
          className="text-xs text-[#9298A5] transition-colors hover:text-[#F5F6F8]"
        >
          Back to home
        </Link>
      </div>

      <main className="relative mx-auto my-12 w-full max-w-md">
        <div className="rounded-2xl border border-white/[0.1] bg-[#101216]/90 p-8 shadow-[0_32px_90px_-32px_rgba(0,0,0,0.95)] backdrop-blur-xl">
          <div className="mb-7">
            <h1 className="text-2xl font-semibold tracking-tight text-[#F5F6F8]">
              {title}
            </h1>
            <p className="mt-2 text-sm text-[#9298A5]">{subtitle}</p>
          </div>
          {children}
        </div>
        {footer && (
          <div className="mt-6 text-center text-sm text-[#9298A5]">{footer}</div>
        )}
      </main>

      <div className="relative text-center text-xs text-[#666D79]">
        Proofly · Show the work. Not just the words.
      </div>
    </div>
  );
}
