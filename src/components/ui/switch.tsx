import * as React from "react";
import { Switch as SwitchPrimitive } from "radix-ui";
import { cn } from "@/lib/utils";

const Switch = React.forwardRef<
  React.ComponentRef<typeof SwitchPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof SwitchPrimitive.Root>
>(({ className, ...props }, ref) => (
  <SwitchPrimitive.Root
    className={cn(
      "peer inline-flex h-5.5 w-10 shrink-0 cursor-pointer items-center rounded-full border border-white/[0.12] bg-[#171A20] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9BB0D3]/40 disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:bg-[#ECEEF2] data-[state=checked]:border-[#ECEEF2]",
      className
    )}
    {...props}
    ref={ref}
  >
    <SwitchPrimitive.Thumb
      className={cn(
        "pointer-events-none block h-4 w-4 rounded-full bg-[#8E95A2] transition-transform data-[state=checked]:translate-x-[20px] data-[state=unchecked]:translate-x-[2px] data-[state=checked]:bg-[#07080A]"
      )}
    />
  </SwitchPrimitive.Root>
));
Switch.displayName = "Switch";

export { Switch };
