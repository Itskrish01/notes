"use client";

import { useState } from "react";
import { Archive } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

interface Tag {
  id: string;
  name: string;
}

interface Note {
  id: string;
  title: string;
  content: string;
  isArchived: boolean;
  createdAt: string;
  updatedAt: string;
  userId: string;
  tags: Tag[];
}

interface ClientArchivedProps {
  initialNotes: Note[];
}

export default function ClientArchived({ initialNotes }: ClientArchivedProps) {
  const [notes, setNotes] = useState<Note[]>(initialNotes);
  const router = useRouter();

  // Unarchive a note
  const handleUnarchive = async (noteId: string, e: React.MouseEvent) => {
    e.stopPropagation();

    try {
      const response = await fetch(`/api/notes/${noteId}/archive`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ isArchived: false }),
      });

      if (!response.ok) {
        throw new Error("Failed to unarchive note");
      }

      // Remove the note from the list
      setNotes((prev) => prev.filter((note) => note.id !== noteId));
      toast.success("Note unarchived successfully");
      router.refresh(); // Refresh the server component
    } catch (error) {
      console.error("Error unarchiving note:", error);
      toast.error("Failed to unarchive note");
    }
  };

  // View a note
  const handleViewNote = (noteId: string) => {
    router.push(`/dashboard/notes/${noteId}`);
  };

  return (
    <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {/* Empty state */}
      {notes.length === 0 && (
        <div className="col-span-full rounded-lg border-2 border-dashed h-60 flex flex-col items-center justify-center bg-muted/20">
          <div className="flex flex-col items-center justify-center space-y-3 p-4 text-center">
            <Archive className="h-8 w-8 md:h-10 md:w-10 text-muted-foreground" />
            <h3 className="text-lg md:text-xl font-semibold">
              No archived notes
            </h3>
            <p className="text-sm text-muted-foreground">
              Your archived notes will appear here
            </p>
          </div>
        </div>
      )}

      {/* Show archived notes */}
      {notes.map((note) => (
        <div
          key={note.id}
          onClick={() => handleViewNote(note.id)}
          className="group relative flex flex-col h-full overflow-hidden rounded-lg border border-border/50 bg-background transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-[0_10px_40px_-25px_rgba(0,0,0,0.15)] cursor-pointer"
        >
          {/* Gradient line animation on hover */}
          <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-primary/60 via-primary/40 to-transparent opacity-0 transition-opacity duration-200 group-hover:opacity-100" />

          {/* Header */}
          <div className="p-4 pb-2">
            <h3 className="line-clamp-1 text-base font-medium leading-tight text-foreground transition-colors group-hover:text-primary">
              {note.title}
            </h3>
            {note.tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-2">
                {note.tags.map((tag) => (
                  <span
                    key={tag.id}
                    className="inline-flex rounded-md bg-secondary px-2 py-0.5 text-[10px] font-medium tracking-wide text-secondary-foreground"
                  >
                    {tag.name}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Content */}
          <div className="flex-grow px-4 pb-3 pt-0">
            <div className="min-h-[4.5rem] leading-relaxed">
              {note.content ? (
                <p
                  className="line-clamp-3 text-sm text-muted-foreground/90"
                  dangerouslySetInnerHTML={{
                    __html:
                      note.content.replace(/<[^>]*>/g, " ").substring(0, 120) +
                      (note.content.length > 120 ? "\u2026" : ""),
                  }}
                />
              ) : (
                <p className="text-sm italic text-muted-foreground/50">
                  No content
                </p>
              )}
            </div>
          </div>

          {/* Footer */}
          <div className="mt-auto flex items-center justify-between gap-2 px-4 pb-4 pt-2">
            <p className="text-[11px] font-medium tracking-wide text-muted-foreground/70">
              {formatDistanceToNow(new Date(note.updatedAt), {
                addSuffix: true,
              })}
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={(e) => handleUnarchive(note.id, e)}
              className="text-xs"
            >
              Unarchive
            </Button>
          </div>
        </div>
      ))}
    </div>
  );
}
