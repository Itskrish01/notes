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
import { Plus, BookOpen, Clock, ScrollText } from "lucide-react";
import { useNotes } from "@/hooks/use-notes";
import { useState } from "react";
import { formatDistanceToNow } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { useRouter } from "next/navigation";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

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
        <h1 className="text-3xl font-bold tracking-tight">My Notes</h1>
        <Button className="flex items-center gap-2" onClick={handleNewNote}>
          <Plus className="h-4 w-4" /> New Note
        </Button>
      </div>

      <Separator className="my-4" />

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {/* Empty state */}
        {!loading && notes.length === 0 && (
          <Card className="col-span-full flex flex-col items-center justify-center py-16 px-4 border-dashed border-2 bg-muted/30">
            <div className="flex flex-col items-center justify-center space-y-6 p-4 text-center max-w-md">
              <div className="rounded-full bg-primary/10 p-5 ring-4 ring-primary/5">
                <ScrollText className="h-12 w-12 text-primary" />
              </div>
              <div className="space-y-2">
                <CardTitle className="text-2xl">
                  Your notes journey begins here
                </CardTitle>
                <CardDescription className="text-base">
                  Create your first note to start organizing your thoughts,
                  ideas, and inspirations in one beautiful place.
                </CardDescription>
              </div>
              <Button
                size="lg"
                className="mt-2 flex items-center gap-2"
                onClick={handleNewNote}
              >
                <Plus className="h-4 w-4" /> Create Your First Note
              </Button>
            </div>
          </Card>
        )}

        {/* Show notes */}
        {notes.map((note) => (
          <Card
            key={note.id}
            className="group cursor-pointer overflow-hidden transition-all hover:shadow-md hover:border-primary/30 flex flex-col"
            onClick={() => handleNoteSelect(note.id)}
          >
            <div
              className={cn(
                "h-1 w-full bg-gradient-to-r",
                note.tags.length > 0
                  ? "from-primary/80 to-primary/40"
                  : "from-muted-foreground/30 to-muted-foreground/10"
              )}
            />
            <CardHeader className="pb-2">
              <div className="flex items-start justify-between">
                <CardTitle className="text-xl line-clamp-1 group-hover:text-primary transition-colors">
                  {note.title}
                </CardTitle>
                <BookOpen className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
              {note.tags.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-1.5">
                  {note.tags.map((tag) => (
                    <Badge
                      key={tag.id}
                      variant="secondary"
                      className="text-xs font-normal"
                    >
                      {tag.name}
                    </Badge>
                  ))}
                </div>
              )}
            </CardHeader>
            <CardContent className="text-sm flex-1">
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
            <CardFooter className="pt-2 border-t text-xs text-muted-foreground flex items-center gap-2">
              <Clock className="h-3 w-3" />
              <span>
                {formatDistanceToNow(new Date(note.updatedAt), {
                  addSuffix: true,
                })}
              </span>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
