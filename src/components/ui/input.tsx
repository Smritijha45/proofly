import * as React from "react";
import { cn } from "@/lib/utils";

const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<"input">>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          "flex h-9.5 w-full rounded-lg border border-white/[0.09] bg-[#0C0E11] px-3 py-2 text-sm text-[#ECEEF2] placeholder:text-[#5C626E] transition-colors duration-150 focus-visible:outline-none focus-visible:border-white/[0.26] focus-visible:ring-2 focus-visible:ring-[#9BB0D3]/18 disabled:cursor-not-allowed disabled:opacity-50",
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
