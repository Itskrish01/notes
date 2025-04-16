import { formatDistanceToNow } from "date-fns";
import Link from "next/link";
import { BookOpen, Sparkles, Star } from "lucide-react";
import { Button } from "@/components/ui/button";

// Define types locally to fix linter error
interface Tag {
  id: string;
  name: string;
}

interface Note {
  id: string;
  title: string;
  content: string;
  isArchived: boolean;
  isFavorite: boolean;
  isPublic?: boolean;
  createdAt: string;
  updatedAt: string;
  userId: string;
  tags: Tag[];
}

interface NoteCardProps {
  note: Note;
  showFavoriteBadge?: boolean;
  onUnarchive?: (noteId: string, e: React.MouseEvent) => void;
}

export const NoteCard = ({
  note,
  showFavoriteBadge = false,
  onUnarchive,
}: NoteCardProps) => {
  const isRecent =
    Date.now() - new Date(note.updatedAt).getTime() < 24 * 60 * 60 * 1000;

  const handleUnarchive = (e: React.MouseEvent) => {
    if (onUnarchive) {
      e.preventDefault();
      e.stopPropagation();
      onUnarchive(note.id, e);
    }
  };

  return (
    <Link href={`/dashboard/notes/${note.id}`} key={note.id}>
      <div className="group relative flex flex-col h-full overflow-hidden  rounded-lg border border-border/50 bg-primary/5 transition-all duration-500 ease-out hover:scale-[1.02] hover:-translate-y-1.5 hover:border-primary/40 hover:shadow-[0_20px_35px_-15px_rgba(0,0,0,0.25),0_10px_20px_-12px_rgba(var(--primary-rgb),0.1)] before:absolute before:inset-0 before:rounded-lg before:border before:border-primary/0 before:opacity-0 before:transition-all before:duration-500 before:ease-out group-hover:before:border-primary/40 group-hover:before:opacity-100">
        {/* Gradient overlay on hover */}
        <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-transparent to-transparent opacity-0 transition-all duration-700 ease-in-out group-hover:opacity-100 group-hover:from-primary/5 group-hover:via-transparent group-hover:to-primary/5 pointer-events-none"></div>

        {/* Inner glow effect */}
        <div className="absolute inset-0 opacity-0 transition-opacity duration-700 ease-in-out group-hover:opacity-80 pointer-events-none">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-primary/3 blur-md"></div>
          <div className="absolute top-0 left-0 w-full h-1/3 bg-gradient-to-b from-white/10 to-transparent blur-sm"></div>
        </div>

        {/* Shimmer effect */}
        <div className="absolute -inset-x-full top-0 h-[150%] opacity-0 group-hover:opacity-100 -skew-x-12 bg-gradient-to-r from-transparent via-white/5 to-transparent group-hover:animate-[shimmer_2s_infinite] pointer-events-none"></div>

        {/* Edge highlight */}
        <div className="absolute inset-0 rounded-lg opacity-0 transition-opacity duration-700 group-hover:opacity-100 overflow-hidden pointer-events-none">
          <div className="absolute top-0 left-[5%] right-[5%] h-[1px] bg-gradient-to-r from-transparent via-primary/50 to-transparent animate-pulse"></div>
          <div className="absolute bottom-0 left-[5%] right-[5%] h-[1px] bg-gradient-to-r from-transparent via-primary/30 to-transparent animate-pulse"></div>
        </div>

        {/* Recent badge */}
        {isRecent && (
          <div className="absolute right-3 bottom-3 z-10">
            <div className="flex items-center gap-1 rounded-full border border-border/50 bg-background/80 px-2.5 py-1 shadow-sm backdrop-blur-sm">
              <Sparkles className="h-3 w-3 text-primary" />
              <span className="text-[10px] font-medium text-primary">
                Recent
              </span>
            </div>
          </div>
        )}

        {/* Header */}
        <div className="p-4 pb-2 relative z-10 transition-all duration-500 ease-out group-hover:translate-y-[-3px]">
          <div className="flex items-start justify-between gap-3">
            <h3 className="line-clamp-1 text-base font-medium leading-tight text-foreground transition-all duration-500 ease-out group-hover:text-primary">
              {note.title || "Untitled Note"}
            </h3>
            <div className="flex items-center gap-2">
              {showFavoriteBadge && (
                <Star className="h-4 w-4 text-yellow-400 fill-yellow-400 drop-shadow-sm transition-all duration-500 ease-out group-hover:scale-110" />
              )}
              <BookOpen className="h-4 w-4 flex-shrink-0 text-muted-foreground/70 transition-all duration-500 ease-out group-hover:scale-125 group-hover:rotate-6 group-hover:text-primary" />
            </div>
          </div>
          <p className="mt-1.5 text-[11px] font-medium tracking-wide text-muted-foreground/70 transition-all duration-500 ease-out group-hover:text-muted-foreground/90">
            {formatDistanceToNow(new Date(note.updatedAt), {
              addSuffix: true,
            })}
          </p>
        </div>

        {/* Content */}
        <div className="flex-grow px-4 pb-3 pt-0 relative z-10 transition-all duration-500 ease-out group-hover:translate-y-[-3px]">
          <div className="min-h-[4.5rem] leading-relaxed">
            {note.content ? (
              <p
                className="line-clamp-3 text-sm text-muted-foreground/90 transition-all duration-500 ease-out group-hover:text-foreground"
                dangerouslySetInnerHTML={{
                  __html:
                    note.content.replace(/<[^>]*>/g, " ").substring(0, 120) +
                    (note.content.length > 120 ? "\u2026" : ""),
                }}
              />
            ) : (
              <p className="text-sm italic text-muted-foreground/50 transition-all duration-500 ease-out group-hover:text-muted-foreground/70">
                No content
              </p>
            )}
          </div>
        </div>

        {/* Footer - Tags or Unarchive button */}
        <div className="mt-auto px-4 pb-4 pt-0 relative z-10 transition-all duration-500 ease-out group-hover:translate-y-[-3px]">
          {note.isArchived && onUnarchive ? (
            <div className="flex justify-start">
              <Button
                variant="outline"
                size="sm"
                onClick={handleUnarchive}
                className="text-xs bg-background/80 backdrop-blur-sm shadow-sm transition-opacity duration-200 cursor-pointer"
              >
                Unarchive
              </Button>
            </div>
          ) : (
            note.tags &&
            note.tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {note.tags.map((tag: Tag) => (
                  <span
                    key={tag.id}
                    className="inline-flex rounded-md bg-secondary px-2 py-0.5 text-[10px] font-medium tracking-wide text-secondary-foreground shadow-sm transition-all duration-500 ease-out group-hover:bg-primary/15 group-hover:text-primary group-hover:shadow"
                  >
                    {tag.name}
                  </span>
                ))}
              </div>
            )
          )}
        </div>
      </div>
    </Link>
  );
};
