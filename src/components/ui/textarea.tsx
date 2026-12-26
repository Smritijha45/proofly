import * as React from "react";
import { cn } from "@/lib/utils";

const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.ComponentProps<"textarea">
>(({ className, ...props }, ref) => {
  return (
    <textarea
      className={cn(
        "flex min-h-[110px] w-full rounded-xl border border-white/[0.1] bg-[#101216] px-3.5 py-2.5 text-sm leading-relaxed text-[#F5F6F8] placeholder:text-[#666D79] transition-colors duration-150 focus-visible:outline-none focus-visible:border-[#7C9CFF]/60 focus-visible:ring-2 focus-visible:ring-[#7C9CFF]/20 disabled:cursor-not-allowed disabled:opacity-50 resize-y",
        className
      )}
      ref={ref}
      {...props}
    />
  );
});
Textarea.displayName = "Textarea";

export { Textarea };
