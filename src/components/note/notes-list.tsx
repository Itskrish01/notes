"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useNotes } from "@/hooks/use-notes";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { Plus, Clock, Tag as TagIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

interface Tag {
  id: string;
  name: string;
}

interface Note {
  id: string;
  title: string;
  content: string;
  updatedAt: string;
  createdAt: string;
  isArchived: boolean;
  isFavorite: boolean;
  tags?: Tag[];
}

interface NotesListProps {
  currentNoteId: string;
}

export function NotesList({ currentNoteId }: NotesListProps) {
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const { notes: hookNotes, loading: hookLoading, fetchNotes } = useNotes();

  useEffect(() => {
    // First try to use notes from the hook state
    if (hookNotes && hookNotes.length > 0) {
      const activeNotes = hookNotes
        .filter((note) => !note.isArchived)
        .sort(
          (a, b) =>
            new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
        );
      setNotes(activeNotes);
      setLoading(false);
    } else {
      // Fallback to fetching notes
      const loadNotes = async () => {
        setLoading(true);
        try {
          await fetchNotes();
          // The fetchNotes function updates the notes state in the useNotes hook,
          // but doesn't return anything, so we need to check hookNotes after it completes
          if (hookNotes) {
            const activeNotes = hookNotes
              .filter((note) => !note.isArchived)
              .sort(
                (a, b) =>
                  new Date(b.updatedAt).getTime() -
                  new Date(a.updatedAt).getTime()
              );
            setNotes(activeNotes);
          }
        } catch (error) {
          console.error("Failed to fetch notes:", error);
        } finally {
          setLoading(false);
        }
      };

      loadNotes();
    }
  }, [hookNotes, fetchNotes]);

  const handleNoteClick = (noteId: string) => {
    router.push(`/dashboard/notes/${noteId}`);
  };

  const handleCreateNote = () => {
    router.push("/dashboard/notes/new");
  };

  if (loading || hookLoading) {
    return (
      <div className="p-2 sm:p-4 space-y-3 sm:space-y-5">
        <div className="flex justify-center mb-2 sm:mb-3">
          <div className="h-8 sm:h-10 bg-muted-foreground/10 rounded-md w-4/5"></div>
        </div>
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="animate-pulse space-y-2 sm:space-y-3 p-2 sm:p-3 rounded-lg bg-muted/30"
          >
            <div className="h-4 sm:h-5 bg-muted-foreground/20 rounded w-3/4"></div>
            <div className="flex gap-1.5">
              <div className="h-3 sm:h-4 bg-muted-foreground/10 rounded w-12 sm:w-14"></div>
              <div className="h-3 sm:h-4 bg-muted-foreground/10 rounded w-14 sm:w-16"></div>
            </div>
            <div className="h-2.5 sm:h-3 bg-muted-foreground/10 rounded w-1/4"></div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full w-full max-w-full sm:max-w-md mx-auto">
      <div className="p-2 sm:p-4">
        <Button
          onClick={handleCreateNote}
          className="w-full font-medium rounded-md shadow-sm hover:shadow transition-all h-8 sm:h-10"
          size="sm"
          variant="default"
        >
          <Plus className="h-3.5 w-3.5 sm:h-4 sm:w-4 mr-1.5 sm:mr-2" />
          <span className="text-xs sm:text-sm">Create New Note</span>
        </Button>
      </div>
      <ScrollArea className="flex-1 no-scrollbar">
        <div className="px-1 sm:px-2 pb-4">
          {notes.length === 0 ? (
            <div className="text-center p-4 sm:p-8 rounded-lg border-2 border-dashed bg-muted/30 mx-1 my-2 sm:my-4">
              <div className="flex flex-col items-center space-y-1 sm:space-y-2">
                <TagIcon className="h-6 w-6 sm:h-8 sm:w-8 text-muted-foreground/50" />
                <h3 className="font-medium text-sm sm:text-base">
                  No notes found
                </h3>
                <p className="text-xs sm:text-sm text-muted-foreground">
                  Create your first note to get started
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-1.5 sm:space-y-2">
              {notes.map((note) => {
                // Get tags from note
                const noteTags = note.tags?.map((t) => t.name) || [];

                // Get a snippet of content (if any)
                const contentSnippet = note.content
                  ? note.content.replace(/<[^>]*>/g, " ").substring(0, 60) +
                    (note.content.length > 60 ? "..." : "")
                  : "";

                return (
                  <div
                    key={note.id}
                    className={cn(
                      "rounded-lg overflow-hidden border transition-all group",
                      note.id === currentNoteId
                        ? "bg-accent border-primary shadow-sm"
                        : "bg-card hover:bg-accent/50 hover:border-primary/30"
                    )}
                  >
                    <div
                      className="cursor-pointer p-2 sm:p-3"
                      onClick={() => handleNoteClick(note.id)}
                    >
                      <div className="flex items-start justify-between">
                        <h3
                          className={cn(
                            "font-medium text-sm sm:text-base line-clamp-1 transition-colors",
                            note.id === currentNoteId
                              ? "text-primary"
                              : "group-hover:text-primary/90"
                          )}
                        >
                          {note.title || "Untitled Note"}
                        </h3>
                      </div>

                      {contentSnippet && (
                        <p className="text-xs sm:text-sm text-muted-foreground mt-1 sm:mt-1.5 line-clamp-1">
                          {contentSnippet}
                        </p>
                      )}

                      <div className="flex items-center justify-between mt-1.5 sm:mt-2">
                        <div className="flex flex-wrap gap-1 sm:gap-1.5 flex-1 min-h-[1.25rem] sm:min-h-[1.5rem]">
                          {noteTags.length > 0 &&
                            noteTags.map((tag: string, i: number) => (
                              <Badge
                                key={i}
                                variant="secondary"
                                className="text-[10px] sm:text-xs px-1 sm:px-1.5 py-0 h-4 sm:h-5 font-normal"
                              >
                                {tag}
                              </Badge>
                            ))}
                        </div>

                        <div className="flex items-center text-[10px] sm:text-xs text-muted-foreground">
                          <Clock className="h-2.5 w-2.5 sm:h-3 sm:w-3 mr-0.5 sm:mr-1" />
                          {format(new Date(note.updatedAt), "d MMM")}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
