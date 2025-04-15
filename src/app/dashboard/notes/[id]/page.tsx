import { Suspense } from "react";
import { ServerNoteView } from "@/components/note/server-note-view";

// Loading skeleton for the note view
function NoteViewSkeleton() {
  return (
    <div className="max-w-4xl mx-auto">
      {/* Header with navigation and actions */}
      <div className="flex items-center justify-between mb-8">
        <div className="md:block hidden">
          <div className="h-9 w-24 bg-muted/30 rounded-md animate-pulse" />
        </div>
        <div className="flex gap-2">
          <div className="h-9 w-24 bg-muted/30 rounded-md animate-pulse" />
          <div className="h-9 w-24 bg-muted/30 rounded-md animate-pulse" />
        </div>
      </div>

      {/* Content container */}
      <div className="space-y-6">
        {/* Title */}
        <div className="relative">
          <div className="h-9 w-96 bg-muted/30 rounded-md animate-pulse" />
          <div className="absolute bottom-0 left-0 w-24 h-0.5 bg-gradient-to-r from-primary/30 to-transparent"></div>
        </div>

        {/* Metadata */}
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <div className="h-4 w-32 bg-muted/30 rounded-md animate-pulse" />
          <div className="h-4 w-32 bg-muted/30 rounded-md animate-pulse" />
        </div>

        {/* Tags */}
        <div className="flex flex-wrap gap-2">
          <div className="h-5 w-16 bg-muted/30 rounded-full animate-pulse" />
          <div className="h-5 w-20 bg-muted/30 rounded-full animate-pulse" />
          <div className="h-5 w-24 bg-muted/30 rounded-full animate-pulse" />
        </div>

        {/* Content */}
        <div className="space-y-4">
          {[...Array(6)].map((_, i) => (
            <div
              key={i}
              className="h-4 bg-muted/30 rounded-md animate-pulse"
              style={{ width: `${Math.random() * 40 + 60}%` }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export default async function NotePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: noteId } = await params;

  if (!noteId) {
    return <div>Invalid note ID</div>;
  }

  return (
    <div className="p-4 md:p-6 pt-14 md:pt-6">
      <Suspense fallback={<NoteViewSkeleton />}>
        <ServerNoteView noteId={noteId} />
      </Suspense>
    </div>
  );
}
