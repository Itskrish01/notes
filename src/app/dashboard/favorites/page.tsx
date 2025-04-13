import { Suspense } from "react";
import { getNotes, getTags } from "@/lib/notes/server-actions";
import { getCurrentUser } from "@/lib/session";
import { redirect } from "next/navigation";
import { ClientFavorites } from "@/components/note/client-favorites";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Star } from "lucide-react";

// Loading component for Suspense fallback
function LoadingFavorites() {
  return (
    <div className="space-y-4 sm:space-y-6 p-6">
      {/* Header Skeleton */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <div className="flex items-center">
            <div className="h-6 w-6 mr-2 bg-yellow-400/30 rounded-md animate-pulse" />
            <div className="h-8 w-32 bg-muted/30 rounded-md animate-pulse" />
          </div>
          <div className="h-4 w-36 bg-muted/30 rounded-md mt-2 animate-pulse" />
        </div>
        <div className="flex gap-2 sm:gap-4 items-center">
          <div className="h-9 w-[200px] bg-muted/30 rounded-md animate-pulse" />
          <div className="h-9 w-24 bg-muted/30 rounded-md animate-pulse" />
        </div>
      </div>

      {/* Tags Skeleton */}
      <div className="flex flex-wrap gap-1.5">
        <div className="h-6 w-20 bg-muted/30 rounded-full animate-pulse" />
        <div className="h-6 w-16 bg-muted/30 rounded-full animate-pulse" />
        <div className="h-6 w-24 bg-muted/30 rounded-full animate-pulse" />
      </div>

      <Separator className="my-2 sm:my-4" />

      {/* Notes Grid Skeleton */}
      <div className="grid gap-4 sm:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {[...Array(6)].map((_, i) => (
          <div
            key={i}
            className="flex flex-col h-[200px] rounded-lg border border-border/50 bg-background overflow-hidden"
          >
            {/* Note Header with Star */}
            <div className="p-3 pb-1.5 border-b border-border/40 animate-pulse">
              <div className="flex justify-between items-start">
                <div className="h-5 w-3/4 bg-muted/30 rounded-md" />
                <div className="h-4 w-4 bg-yellow-400/30 rounded-md ml-2" />
              </div>
              <div className="h-3 w-24 bg-muted/30 rounded-md mt-2" />
            </div>

            {/* Content */}
            <div className="p-3 pt-2 flex-grow space-y-2 animate-pulse">
              <div className="h-3 w-full bg-muted/30 rounded-md" />
              <div className="h-3 w-5/6 bg-muted/30 rounded-md" />
              <div className="h-3 w-4/6 bg-muted/30 rounded-md" />
            </div>

            {/* Tags */}
            <div className="px-3 pb-3 pt-0 flex flex-wrap gap-1.5 animate-pulse">
              <div className="h-4 w-12 bg-muted/30 rounded-sm" />
              <div className="h-4 w-16 bg-muted/30 rounded-sm" />
              <div className="h-4 w-14 bg-muted/30 rounded-sm" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// Async component to fetch data
async function FavoritesContent() {
  const [notes, tags] = await Promise.all([
    getNotes({ tab: "favorites" }),
    getTags(),
  ]);

  return <ClientFavorites initialNotes={notes} initialTags={tags} />;
}

export default async function FavoritesPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  return (
    <Suspense fallback={<LoadingFavorites />}>
      <FavoritesContent />
    </Suspense>
  );
}
