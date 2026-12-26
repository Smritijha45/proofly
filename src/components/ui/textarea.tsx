import * as React from "react";
import { cn } from "@/lib/utils";

const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.ComponentProps<"textarea">
>(({ className, ...props }, ref) => {
  return (
    <textarea
      className={cn(
        "flex min-h-[108px] w-full rounded-lg border border-white/[0.09] bg-[#0C0E11] px-3 py-2.5 text-sm leading-relaxed text-[#ECEEF2] placeholder:text-[#5C626E] transition-colors duration-150 focus-visible:outline-none focus-visible:border-white/[0.26] focus-visible:ring-2 focus-visible:ring-[#9BB0D3]/18 disabled:cursor-not-allowed disabled:opacity-50 resize-y",
        className
      )}
      ref={ref}
      {...props}
    />
  );
});
Textarea.displayName = "Textarea";

export { Textarea };
