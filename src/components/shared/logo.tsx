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
  const markSize = size === "sm" ? "h-6 w-6" : size === "lg" ? "h-8 w-8" : "h-7 w-7";
  const textSize = size === "sm" ? "text-[15px]" : size === "lg" ? "text-xl" : "text-[17px]";

  const content = (
    <span className={cn("inline-flex items-center gap-2.5 select-none", className)}>
      <span
        className={cn(
          "relative inline-flex items-center justify-center rounded-[9px] border border-white/[0.14] bg-gradient-to-br from-[#1B1F27] to-[#0D0F14] shadow-[0_1px_0_rgba(255,255,255,0.12)_inset]",
          markSize
        )}
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 24 24"
          className="h-3.5 w-3.5 text-[#7C9CFF]"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.3"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M5 12.5 9.5 17 19 7" />
        </svg>
      </span>
      <span className={cn("font-semibold tracking-[-0.03em] text-[#F5F6F8]", textSize)}>
        Proofly
      </span>
    </span>
  );

  if (!href) return content;

  return (
    <Link href={href} className="inline-flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C9CFF]/40 rounded-lg">
      {content}
    </Link>
  );
}
