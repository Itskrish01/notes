"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Archive } from "lucide-react";
import { useState, useEffect } from "react";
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

export default function ArchivedNotesPage() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  // Fetch archived notes
  useEffect(() => {
    const fetchArchivedNotes = async () => {
      try {
        setLoading(true);
        const response = await fetch("/api/notes/archived");

        if (!response.ok) {
          throw new Error("Failed to fetch archived notes");
        }

        const data = await response.json();
        setNotes(data);
      } catch (error) {
        console.error("Error fetching archived notes:", error);
        toast.error("Failed to load archived notes");
      } finally {
        setLoading(false);
      }
    };

    fetchArchivedNotes();
  }, []);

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
    <div className="space-y-4 p-4 md:p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl md:text-2xl font-bold">Archived Notes</h1>
      </div>

      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {/* Empty state */}
        {!loading && notes.length === 0 && (
          <Card className="col-span-full flex h-60 flex-col items-center justify-center">
            <div className="flex flex-col items-center justify-center space-y-3 p-4 text-center">
              <Archive className="h-8 w-8 md:h-10 md:w-10 text-muted-foreground" />
              <CardTitle className="text-lg md:text-xl">
                No archived notes
              </CardTitle>
              <CardDescription>
                Your archived notes will appear here
              </CardDescription>
            </div>
          </Card>
        )}

        {/* Show archived notes */}
        {notes.map((note) => (
          <Card
            key={note.id}
            className="cursor-pointer transition-all hover:shadow-md opacity-75 flex flex-col h-full"
            onClick={() => handleViewNote(note.id)}
          >
            <CardHeader className="pb-2">
              <CardTitle className="text-base md:text-lg line-clamp-1">
                {note.title}
              </CardTitle>
              {note.tags.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-1">
                  {note.tags.map((tag) => (
                    <Badge key={tag.id} variant="secondary" className="text-xs">
                      {tag.name}
                    </Badge>
                  ))}
                </div>
              )}
            </CardHeader>
            <CardContent className="pb-2 pt-0 flex-grow">
              <p className="line-clamp-3 text-sm text-muted-foreground">
                {note.content ? (
                  <span
                    dangerouslySetInnerHTML={{
                      __html:
                        note.content
                          .replace(/<[^>]*>/g, " ")
                          .substring(0, 120) +
                        (note.content.length > 120 ? "..." : ""),
                    }}
                  />
                ) : (
                  <span className="italic text-muted-foreground">
                    No content
                  </span>
                )}
              </p>
            </CardContent>
            <CardFooter className="flex items-center justify-between pt-1 mt-auto">
              <p className="text-xs text-muted-foreground">
                {formatDistanceToNow(new Date(note.updatedAt), {
                  addSuffix: true,
                })}
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={(e) => handleUnarchive(note.id, e)}
              >
                Unarchive
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
