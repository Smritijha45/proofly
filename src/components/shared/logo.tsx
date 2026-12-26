import Link from "next/link";
import { cn } from "@/lib/utils";

export function ProoflyLogo({
  className,
  href = "/",
  size = "md",
}: {
  className?: string;
  href?: string | null;
  size?: "sm" | "md" | "lg";
}) {
  const markSize = size === "sm" ? "h-5.5 w-5.5" : size === "lg" ? "h-7 w-7" : "h-6 w-6";
  const textSize = size === "sm" ? "text-[14px]" : size === "lg" ? "text-lg" : "text-[15px]";

  const content = (
    <span className={cn("inline-flex items-center gap-2 select-none", className)}>
      <span
        className={cn(
          "relative inline-flex items-center justify-center rounded-md border border-white/[0.14] bg-[#14171D] shadow-[inset_0_1px_0_rgba(255,255,255,0.1)]",
          markSize
        )}
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 24 24"
          className="h-3.5 w-3.5 text-[#ECEEF2]"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M5 12.5 9.5 17 19 7" />
        </svg>
      </span>
      <span className={cn("font-semibold tracking-[-0.025em] text-[#ECEEF2]", textSize)}>
        Proofly
      </span>
    </span>
  );

  if (!href) return content;

  return (
    <Link
      href={href}
      className="inline-flex items-center rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9BB0D3]/40"
    >
      {content}
    </Link>
  );
}
