import { Skeleton } from "@/components/ui/spinner";

export function RouteLoading({ variant = "grid" }: { variant?: "grid" | "page" | "editor" }) {
  if (variant === "editor") {
    return (
      <div className="mx-auto max-w-[720px] px-6 pt-28">
        <Skeleton className="size-11 rounded-2xl" />
        <Skeleton className="mt-6 h-10 w-3/4" />
        <Skeleton className="mt-6 h-4 w-48" />
        <div className="mt-10 space-y-3">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-11/12" />
          <Skeleton className="h-4 w-4/5" />
        </div>
      </div>
    );
  }
  if (variant === "page") {
    return (
      <div className="mx-auto max-w-[900px] px-6 pt-14 sm:px-10">
        <Skeleton className="h-10 w-56" />
        <Skeleton className="mt-10 h-40 rounded-xl" />
        <Skeleton className="mt-4 h-32 rounded-xl" />
      </div>
    );
  }
  return (
    <div className="mx-auto max-w-[1080px] px-4 pt-14 sm:px-10">
      <Skeleton className="h-4 w-32" />
      <Skeleton className="mt-3 h-10 w-80" />
      <div className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-[228px] rounded-xl" />
        ))}
      </div>
    </div>
  );
}
