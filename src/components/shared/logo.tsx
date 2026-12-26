import Link from "next/link";
import { cn } from "@/lib/utils";

/**
 * Custom geometric Proofly monogram — an architectural "P" formed by a solid
 * structural stem and an offset precision plane separated by a clean optical gap.
 */
export function ProoflyMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={cn("shrink-0", className)}
      aria-hidden="true"
    >
      {/* Left structural stem */}
      <rect x="3.5" y="3" width="4.4" height="18" rx="1.1" fill="#ECEEF2" />
      {/* Detached precision loop representing a published proof layer */}
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M10 3H14.6C18.2 3 21 5.45 21 8.85C21 12.25 18.2 14.7 14.6 14.7H10V11.05H14.35C16.05 11.05 17.15 10.12 17.15 8.85C17.15 7.58 16.05 6.65 14.35 6.65H10V3Z"
        fill="#9BB0D3"
      />
      {/* Clean bottom edge of the vertical stem aligns with lower inner baseline */}
      <rect x="10" y="16.8" width="5.4" height="4.2" rx="1" fill="#ECEEF2" fillOpacity="0.22" />
    </svg>
  );
}

export function ProoflyLogo({
  className,
  href = "/",
  size = "md",
}: {
  className?: string;
  href?: string | null;
  size?: "sm" | "md" | "lg";
}) {
  const iconSize = size === "sm" ? "h-5 w-5" : size === "lg" ? "h-7 w-7" : "h-6 w-6";
  const textSize = size === "sm" ? "text-[15px]" : size === "lg" ? "text-[19px]" : "text-[16px]";

  const content = (
    <span className={cn("inline-flex items-center gap-2 select-none group", className)}>
      <ProoflyMark className={cn(iconSize, "transition-opacity duration-150 group-hover:opacity-90")} />
      <span
        className={cn(
          "font-semibold tracking-[-0.03em] text-[#ECEEF2]",
          textSize
        )}
      >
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
