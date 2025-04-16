"use client";

import { useState } from "react";
import { Archive } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { NoteCard } from "@/components/note/NoteCard";
import { Note } from "@/lib/notes/types";

interface ClientArchivedProps {
  initialNotes: Note[];
}

export default function ClientArchived({ initialNotes }: ClientArchivedProps) {
  const [notes, setNotes] = useState<Note[]>(
    // Ensure all notes have isArchived set to true
    initialNotes.map((note) => ({ ...note, isArchived: true }))
  );
  const router = useRouter();

  // Unarchive a note
  const handleUnarchive = async (noteId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();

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
        <div key={note.id}>
          <NoteCard
            note={note}
            onUnarchive={handleUnarchive}
            showFavoriteBadge={note.isFavorite}
          />
        </div>
      ))}
    </div>
  );
}
