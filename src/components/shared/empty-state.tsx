import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-xl border border-dashed border-white/[0.11] bg-[#0C0E11] px-6 py-12 text-center",
        className
      )}
    >
      <div className="mb-3.5 flex h-10 w-10 items-center justify-center rounded-lg border border-white/[0.09] bg-[#14171D] text-[#8E95A2]">
        <Icon className="h-4.5 w-4.5" />
      </div>
      <h3 className="text-sm font-semibold tracking-tight text-[#ECEEF2]">
        {title}
      </h3>
      <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-[#8E95A2]">
        {description}
      </p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
