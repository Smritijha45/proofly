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
    <div className="relative flex min-h-screen flex-col justify-between bg-[#07080A] px-6 py-8">
      <div className="pointer-events-none absolute inset-0 hero-surface-wash" />

      <div className="relative mx-auto flex w-full max-w-5xl items-center justify-between">
        <ProoflyLogo href="/" size="sm" />
        <Link
          href="/"
          className="text-xs text-[#8E95A2] transition-colors hover:text-[#ECEEF2]"
        >
          Back to home
        </Link>
      </div>

      <main className="relative mx-auto my-12 w-full max-w-[400px] animate-fade-up">
        <div className="glass-panel rounded-xl p-7">
          <div className="mb-6">
            <h1 className="text-xl font-semibold tracking-tight text-[#ECEEF2]">
              {title}
            </h1>
            <p className="mt-1.5 text-sm leading-relaxed text-[#8E95A2]">
              {subtitle}
            </p>
          </div>
          {children}
        </div>
        {footer && (
          <div className="mt-5 text-center text-xs text-[#8E95A2]">{footer}</div>
        )}
      </main>

      <div className="relative text-center text-xs text-[#5C626E]">
        Proofly · Show the work. Not just the words.
      </div>
    </div>
  );
}
