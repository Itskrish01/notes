import { Suspense } from "react";
import { NoteEditor } from "@/components/note/note-editor";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import { redirect } from "next/navigation";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowLeft, Save, TagIcon, Sparkles } from "lucide-react";
import { updateNote } from "@/lib/notes/server-actions";

// Loading skeleton for the note editor
function NoteEditorSkeleton() {
  return (
    <div className="flex flex-col min-h-[calc(100vh-120px)]">
      <div className="sticky top-0 z-50 bg-background/95 backdrop-blur-sm">
        <div className="w-full px-2 sm:px-6 pt-4 sm:pt-6 pb-2">
          {/* Header with back and save buttons */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
            <div className="h-9 w-20 bg-muted/30 rounded-md animate-pulse" />

            <div className="flex flex-wrap items-center gap-2 mt-2 sm:mt-0">
              <div className="hidden sm:flex items-center text-xs text-muted-foreground mr-2">
                <div className="h-4 w-32 bg-muted/30 rounded-md animate-pulse" />
              </div>

              {/* Action buttons */}
              <div className="flex gap-2">
                <div className="h-9 w-20 bg-muted/30 rounded-md animate-pulse" />
                <div className="h-9 w-24 bg-muted/30 rounded-md animate-pulse" />
              </div>
            </div>
          </div>

          {/* Title input */}
          <div className="mb-1">
            <div className="h-10 w-full bg-muted/30 rounded-md animate-pulse" />
          </div>

          {/* Tags */}
          <div className="flex flex-wrap gap-2 mb-4 mt-2">
            <div className="h-6 w-16 bg-muted/30 rounded-full animate-pulse" />
            <div className="h-6 w-20 bg-muted/30 rounded-full animate-pulse" />
            <div className="h-6 w-24 bg-muted/30 rounded-full animate-pulse" />
          </div>
        </div>
        <div className="border-b border-t bg-card/30" />
      </div>

      <div className="flex-1 overflow-auto no-scrollbar">
        <div className="max-w-5xl mx-auto px-2 py-4">
          {/* AI Features Panel Skeleton */}
          <div className="mb-6">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
              {[...Array(4)].map((_, i) => (
                <div
                  key={i}
                  className="h-9 bg-muted/30 rounded-md animate-pulse"
                />
              ))}
            </div>
          </div>

          {/* Editor Content Skeleton */}
          <div className="bg-card rounded-3xl border shadow-sm overflow-hidden p-8">
            <div className="space-y-4">
              {[...Array(8)].map((_, i) => (
                <div
                  key={i}
                  className="h-4 bg-muted/30 rounded-md animate-pulse"
                  style={{ width: `${Math.random() * 40 + 60}%` }}
                />
              ))}
            </div>
          </div>

          {/* Help section skeleton */}
          <div className="mt-8 mb-4 pt-6 border-t text-center">
            <div className="h-4 w-64 mx-auto bg-muted/30 rounded-md animate-pulse" />
          </div>
        </div>
      </div>
    </div>
  );
}

// Async component to fetch note data
async function NoteEditorContent({ noteId }: { noteId: string }) {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  const note = await prisma.note.findUnique({
    where: {
      id: noteId,
      userId: user.id,
    },
    include: {
      tags: true,
    },
  });

  if (!note) {
    return notFound();
  }

  // Format dates for client-side use
  const initialNote = {
    ...note,
    createdAt: note.createdAt.toISOString(),
    updatedAt: note.updatedAt.toISOString(),
  };

  return (
    <NoteEditor
      noteId={noteId}
      initialNote={initialNote}
      serverUpdateNote={updateNote}
    />
  );
}

export default async function EditNotePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: noteId } = await params;

  if (!noteId) {
    return notFound();
  }

  return (
    <Suspense fallback={<NoteEditorSkeleton />}>
      <NoteEditorContent noteId={noteId} />
    </Suspense>
  );
}
