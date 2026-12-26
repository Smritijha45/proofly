import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-medium tracking-wide transition-colors",
  {
    variants: {
      variant: {
        default: "border-white/[0.09] bg-white/[0.035] text-[#A8AFBC]",
        accent: "border-[#9BB0D3]/25 bg-[#9BB0D3]/10 text-[#C4D1E6]",
        success: "border-emerald-400/20 bg-emerald-400/[0.08] text-emerald-300",
        warning: "border-amber-300/20 bg-amber-300/[0.08] text-amber-200",
        danger: "border-rose-400/20 bg-rose-400/[0.08] text-rose-300",
        outline: "border-white/[0.11] bg-transparent text-[#8E95A2]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
