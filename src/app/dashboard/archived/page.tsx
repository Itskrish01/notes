import { Suspense } from "react";
import { getCurrentUser } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import ClientArchived from "@/components/archived/client-archived";
import { Archive } from "lucide-react";
import { Button } from "@/components/ui/button";

// Loading component for archived notes
function LoadingArchived() {
  return (
    <div className="space-y-4 p-4 md:p-6">
      <div className="flex items-center justify-between">
        <div className="h-8 w-48 bg-muted/30 rounded-md animate-pulse" />
      </div>

      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {[...Array(6)].map((_, i) => (
          <div
            key={i}
            className="flex flex-col h-[200px] rounded-lg border border-border/50 bg-background overflow-hidden"
          >
            {/* Header */}
            <div className="p-4 pb-2">
              <div className="h-5 w-3/4 bg-muted/30 rounded-md animate-pulse" />
              {/* Tags */}
              <div className="flex flex-wrap gap-1.5 mt-2">
                <div className="h-4 w-16 bg-muted/30 rounded-md animate-pulse" />
                <div className="h-4 w-12 bg-muted/30 rounded-md animate-pulse" />
              </div>
            </div>

            {/* Content */}
            <div className="flex-grow px-4 pb-3 pt-0">
              <div className="space-y-2 animate-pulse">
                <div className="h-3 w-full bg-muted/30 rounded-md" />
                <div className="h-3 w-5/6 bg-muted/30 rounded-md" />
                <div className="h-3 w-4/6 bg-muted/30 rounded-md" />
              </div>
            </div>

            {/* Footer */}
            <div className="mt-auto flex items-center justify-between gap-2 px-4 pb-4 pt-2">
              <div className="h-3 w-24 bg-muted/30 rounded-md animate-pulse" />
              <div className="h-7 w-20 bg-muted/30 rounded-md animate-pulse" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// Async component to fetch data
async function ArchivedContent() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  // Fetch archived notes on the server
  const notes = await prisma.note.findMany({
    where: {
      userId: user.id,
      isArchived: true,
    },
    include: {
      tags: true,
    },
    orderBy: {
      updatedAt: "desc",
    },
  });

  // Format dates for serialization
  const formattedNotes = notes.map((note) => ({
    ...note,
    createdAt: note.createdAt.toISOString(),
    updatedAt: note.updatedAt.toISOString(),
  }));

  return (
    <div className="space-y-4 p-4 md:p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl md:text-2xl font-bold">Archived Notes</h1>
      </div>

      <ClientArchived initialNotes={formattedNotes} />
    </div>
  );
}

export default async function ArchivedNotesPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  return (
    <Suspense fallback={<LoadingArchived />}>
      <ArchivedContent />
    </Suspense>
  );
}
