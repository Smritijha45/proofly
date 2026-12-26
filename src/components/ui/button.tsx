import * as React from "react";
import { Slot } from "radix-ui";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-medium transition-[background-color,border-color,color,transform] duration-150 active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9BB0D3]/45 focus-visible:ring-offset-2 focus-visible:ring-offset-[#07080A] disabled:pointer-events-none disabled:opacity-50 cursor-pointer [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "bg-[#ECEEF2] text-[#07080A] hover:bg-white shadow-[0_1px_0_rgba(255,255,255,0.5)_inset,0_1px_2px_rgba(0,0,0,0.45)]",
        accent:
          "bg-[#ECEEF2] text-[#07080A] hover:bg-white shadow-[0_1px_0_rgba(255,255,255,0.5)_inset,0_1px_2px_rgba(0,0,0,0.45)]",
        secondary:
          "bg-[#171A20] text-[#ECEEF2] border border-white/[0.09] hover:bg-[#1E222A] hover:border-white/[0.15]",
        outline:
          "bg-transparent text-[#ECEEF2] border border-white/[0.12] hover:bg-white/[0.04] hover:border-white/[0.2]",
        ghost:
          "text-[#8E95A2] hover:text-[#ECEEF2] hover:bg-white/[0.045]",
        destructive:
          "bg-[#E06C6C]/12 text-[#F29C9C] border border-[#E06C6C]/25 hover:bg-[#E06C6C]/20 hover:border-[#E06C6C]/35",
        link: "text-[#B8C6DE] underline-offset-4 hover:underline p-0 h-auto",
      },
      size: {
        default: "h-9.5 px-4 py-2",
        sm: "h-8 rounded-md px-3 text-xs",
        lg: "h-10.5 rounded-lg px-5 text-sm",
        xl: "h-11 rounded-lg px-5 text-[14px]",
        icon: "h-8.5 w-8.5 rounded-lg",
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
