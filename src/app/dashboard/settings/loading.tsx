import { Skeleton } from "@/components/ui/skeleton";

export default function SettingsLoading() {
  return (
    <div className="max-w-3xl space-y-7">
      <div className="space-y-2">
        <Skeleton className="h-3.5 w-20" />
        <Skeleton className="h-7 w-36" />
        <Skeleton className="h-4 w-72" />
      </div>

      <Skeleton className="h-80 rounded-xl" />
      <Skeleton className="h-44 rounded-xl" />
    </div>
  );
}
