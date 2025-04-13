"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { File, Plus, Pin, CalendarClock, Clock } from "lucide-react";
import { useNotes } from "@/hooks/use-notes";
import { useState } from "react";
import { formatDistanceToNow } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { useRouter } from "next/navigation";

export default function DashboardPage() {
  const { notes, loading } = useNotes();
  const router = useRouter();

  // Select a note to view
  const handleNoteSelect = (noteId: string) => {
    router.push(`/dashboard/notes/${noteId}`);
  };

  // Create a new note
  const handleNewNote = () => {
    router.push("/dashboard/notes/new");
  };

  return (
    <div className="space-y-6 p-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">My Notes</h1>
        <Button className="flex items-center gap-2" onClick={handleNewNote}>
          <Plus className="h-4 w-4" /> Create New Note
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {/* Empty state */}
        {!loading && notes.length === 0 && (
          <Card className="col-span-full flex h-60 flex-col items-center justify-center">
            <div className="flex flex-col items-center justify-center space-y-4 p-4 text-center">
              <div className="rounded-full bg-primary/10 p-3">
                <File className="h-10 w-10 text-primary" />
              </div>
              <CardTitle className="text-xl">No notes yet</CardTitle>
              <CardDescription className="max-w-xs">
                Create your first note to get started organizing your thoughts
                and ideas
              </CardDescription>
              <Button
                className="mt-2 flex items-center gap-2"
                onClick={handleNewNote}
              >
                <Plus className="h-4 w-4" /> Create Note
              </Button>
            </div>
          </Card>
        )}

        {/* Show notes */}
        {notes.map((note) => (
          <Card
            key={note.id}
            className="group cursor-pointer transition-all hover:shadow-md hover:border-primary/50"
            onClick={() => handleNoteSelect(note.id)}
          >
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-xl line-clamp-1">
                {note.title}
              </CardTitle>
              {note.tags.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-1.5">
                  {note.tags.map((tag) => (
                    <Badge
                      key={tag.id}
                      variant="outline"
                      className="text-xs font-normal"
                    >
                      {tag.name}
                    </Badge>
                  ))}
                </div>
              )}
            </CardHeader>
            <CardContent className="text-sm">
              <div className="line-clamp-3 text-muted-foreground min-h-[4.5rem]">
                {note.content ? (
                  <span
                    dangerouslySetInnerHTML={{
                      __html:
                        note.content
                          .replace(/<[^>]*>/g, " ")
                          .substring(0, 150) +
                        (note.content.length > 150 ? "..." : ""),
                    }}
                  />
                ) : (
                  <span className="italic text-muted-foreground/70">
                    No content
                  </span>
                )}
              </div>
            </CardContent>
            <CardFooter className="pt-1 border-t text-xs text-muted-foreground flex items-center gap-2">
              <Clock className="h-3 w-3" />
              {formatDistanceToNow(new Date(note.updatedAt), {
                addSuffix: true,
              })}
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
