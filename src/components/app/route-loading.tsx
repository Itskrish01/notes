import { Skeleton } from "@/components/ui/spinner";

export function RouteLoading({ variant = "grid" }: { variant?: "grid" | "page" | "editor" }) {
  if (variant === "editor") {
    return (
      <div className="mx-auto max-w-[820px] px-5 pt-24">
        <Skeleton className="h-14 w-3/4" />
        <Skeleton className="mt-6 h-5 w-40" />
        <div className="mt-12 space-y-3">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-11/12" />
          <Skeleton className="h-4 w-4/5" />
        </div>
      </div>
    );
  }
  if (variant === "page") {
    return (
      <div className="mx-auto max-w-[960px] px-5 pt-10 sm:px-8">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="mt-4 h-14 w-72" />
        <Skeleton className="mt-10 h-56 rounded-card" />
        <Skeleton className="mt-4 h-40 rounded-card" />
      </div>
    );
  }
  return (
    <div className="mx-auto max-w-[1200px] px-4 pt-10 sm:px-8">
      <Skeleton className="h-4 w-36" />
      <Skeleton className="mt-4 h-16 w-80" />
      <div className="mt-12 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-[250px] rounded-card" />
        ))}
      </div>
    </div>
  );
}
