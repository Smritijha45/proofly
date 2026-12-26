import * as React from "react";
import { Slot } from "radix-ui";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C9CFF]/50 focus-visible:ring-offset-2 focus-visible:ring-offset-[#08090B] disabled:pointer-events-none disabled:opacity-50 cursor-pointer [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "bg-[#F5F6F8] text-[#08090B] hover:bg-white shadow-[0_1px_0_rgba(255,255,255,0.4)_inset,0_8px_24px_-12px_rgba(245,246,248,0.45)]",
        accent:
          "bg-[#7C9CFF] text-[#08090B] hover:bg-[#93AEFF] shadow-[0_1px_0_rgba(255,255,255,0.35)_inset,0_10px_28px_-12px_rgba(124,156,255,0.6)]",
        secondary:
          "bg-[#1B1F27] text-[#F5F6F8] border border-white/[0.09] hover:bg-[#232833] hover:border-white/[0.15]",
        outline:
          "bg-transparent text-[#F5F6F8] border border-white/[0.12] hover:bg-white/[0.05] hover:border-white/[0.2]",
        ghost:
          "text-[#9298A5] hover:text-[#F5F6F8] hover:bg-white/[0.05]",
        destructive:
          "bg-[#EF6F6C]/15 text-[#FF9B98] border border-[#EF6F6C]/30 hover:bg-[#EF6F6C]/25",
        link: "text-[#A9B9FF] underline-offset-4 hover:underline p-0 h-auto",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-8.5 rounded-[10px] px-3 text-xs",
        lg: "h-11 rounded-xl px-5 text-sm",
        xl: "h-12 rounded-[14px] px-6 text-[15px]",
        icon: "h-9 w-9 rounded-[10px]",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot.Root : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
