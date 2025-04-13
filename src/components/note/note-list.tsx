import { useRouter } from "next/navigation";
import { formatDistanceToNow } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { BookOpen, Clock, Sparkles } from "lucide-react";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface Note {
  id: string;
  title: string;
  content: string;
  isArchived: boolean;
  isFavorite: boolean;
  createdAt: string;
  updatedAt: string;
  userId: string;
  tags: { id: string; name: string }[];
}

interface NoteListProps {
  notes: Note[];
}

export function NoteList({ notes }: NoteListProps) {
  const router = useRouter();

  const handleNoteSelect = (noteId: string) => {
    router.push(`/dashboard/notes/${noteId}`);
  };

  return (
    <div className="grid gap-4 sm:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {notes.map((note) => {
        const isRecent =
          Date.now() - new Date(note.updatedAt).getTime() < 24 * 60 * 60 * 1000;

        return (
          <Card
            key={note.id}
            className="group cursor-pointer overflow-hidden transition-all hover:shadow-md hover:border-primary/30 flex flex-col h-full relative"
            onClick={() => handleNoteSelect(note.id)}
          >
            <div
              className={cn(
                "h-1 w-full bg-gradient-to-r absolute inset-x-0 top-0",
                note.tags.length > 0
                  ? "from-primary/80 to-primary/40"
                  : "from-muted-foreground/30 to-muted-foreground/10"
              )}
            />
            {isRecent && (
              <div className="absolute top-3 right-3">
                <div className="bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 text-[10px] font-medium px-1.5 py-0.5 rounded-sm flex items-center gap-1">
                  <Sparkles className="h-3 w-3" />
                  <span>Recent</span>
                </div>
              </div>
            )}
            <CardHeader className="pb-2 pt-5">
              <div className="flex items-start justify-between">
                <CardTitle className="text-lg sm:text-xl line-clamp-1 group-hover:text-primary transition-colors">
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
            <CardFooter className="pt-2 border-t text-xs text-muted-foreground flex items-center gap-2 mt-auto">
              <Clock className="h-3 w-3" />
              <span>
                {formatDistanceToNow(new Date(note.updatedAt), {
                  addSuffix: true,
                })}
              </span>
            </CardFooter>
          </Card>
        );
      })}
    </div>
  );
}
