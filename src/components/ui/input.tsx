import * as React from "react";
import { cn } from "@/lib/utils";

const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<"input">>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          "flex h-10 w-full rounded-xl border border-white/[0.1] bg-[#101216] px-3.5 py-2 text-sm text-[#F5F6F8] placeholder:text-[#666D79] transition-colors duration-150 focus-visible:outline-none focus-visible:border-[#7C9CFF]/60 focus-visible:ring-2 focus-visible:ring-[#7C9CFF]/20 disabled:cursor-not-allowed disabled:opacity-50",
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);
Input.displayName = "Input";

export { Input };
