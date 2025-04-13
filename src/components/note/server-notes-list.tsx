import { getNotes } from "@/lib/notes/server-actions";
import { formatDistanceToNow } from "date-fns";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Plus, Star, Search, Clock, FileText } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";

interface ServerNotesListProps {
  currentNoteId?: string;
}

export async function ServerNotesList({ currentNoteId }: ServerNotesListProps) {
  const notes = await getNotes({ tab: "all" });

  return (
    <div className="h-full flex flex-col">
      <div className="p-4 border-b">
        <Link href="/dashboard/notes/new">
          <Button variant="default" className="w-full justify-start">
            <Plus className="mr-2 h-4 w-4" />
            New Note
          </Button>
        </Link>
      </div>

      <div className="p-3 border-b">
        <div className="relative">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Search notes..."
            className="w-full pl-9 h-9 bg-muted/40 focus:bg-background"
            disabled
          />
        </div>
      </div>

      {notes.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-full px-4 text-center text-muted-foreground text-sm">
          <FileText className="h-10 w-10 text-muted-foreground/50 mb-3" />
          <p className="font-medium mb-1">No notes yet</p>
          <p className="text-xs">Create your first note to get started.</p>
        </div>
      ) : (
        <ScrollArea className="flex-1">
          <div className="py-2">
            {notes.map((note) => {
              const isActive = currentNoteId === note.id;
              const updatedAt = new Date(note.updatedAt);
              const isRecent =
                Date.now() - updatedAt.getTime() < 24 * 60 * 60 * 1000;

              return (
                <Link
                  key={note.id}
                  href={`/dashboard/notes/${note.id}`}
                  className={cn(
                    "flex flex-col px-4 py-3 border-l-2 hover:bg-muted/50 transition-colors",
                    isActive
                      ? "border-l-primary bg-primary/5"
                      : "border-l-transparent"
                  )}
                >
                  <div className="flex justify-between items-start gap-2">
                    <div
                      className={cn(
                        "line-clamp-1 font-medium transition-colors",
                        isActive ? "text-primary" : ""
                      )}
                    >
                      {note.title || "Untitled"}
                    </div>
                    {note.isFavorite && (
                      <Star className="h-3.5 w-3.5 text-yellow-500 fill-yellow-500 shrink-0 mt-0.5" />
                    )}
                  </div>

                  <div className="text-xs line-clamp-1 text-muted-foreground/80 mt-1">
                    {note.content
                      .replace(/<[^>]*>/g, " ")
                      .trim()
                      .substring(0, 60) || "No content"}
                  </div>

                  <div className="flex items-center mt-2 text-[10px] text-muted-foreground gap-1">
                    <Clock className="h-3 w-3" />
                    <span
                      className={cn(
                        isRecent && "text-emerald-600 dark:text-emerald-500"
                      )}
                    >
                      {formatDistanceToNow(updatedAt, { addSuffix: true })}
                    </span>

                    {note.tags.length > 0 && (
                      <>
                        <span className="mx-1">•</span>
                        <div className="flex gap-1">
                          {note.tags.slice(0, 2).map((tag) => (
                            <Badge
                              key={tag.id}
                              variant="secondary"
                              className="text-[9px] px-1 py-0 h-4"
                            >
                              {tag.name}
                            </Badge>
                          ))}
                          {note.tags.length > 2 && (
                            <Badge
                              variant="secondary"
                              className="text-[9px] px-1 py-0 h-4"
                            >
                              +{note.tags.length - 2}
                            </Badge>
                          )}
                        </div>
                      </>
                    )}
                  </div>
                </Link>
              );
            })}
          </div>
        </ScrollArea>
      )}
    </div>
  );
}
