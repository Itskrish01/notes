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
import {
  Plus,
  Search,
  Tag as TagIcon,
  ScrollText,
  X,
  Star,
  ArrowUp,
} from "lucide-react";
import { useNotes } from "@/hooks/use-notes";
import { useState, useEffect, useMemo } from "react";
import { formatDistanceToNow } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { useRouter } from "next/navigation";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { useTags } from "@/hooks/use-tags";

export default function FavoritesPage() {
  const router = useRouter();
  const { notes, loading } = useNotes();
  const { tags } = useTags();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 300);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const favoriteNotes = useMemo(() => {
    if (!notes) return [];
    return notes.filter((note) => !note.isArchived && note.isFavorite);
  }, [notes]);

  const displayedNotes = useMemo(() => {
    return favoriteNotes.filter((note) => {
      const matchesSearch =
        !searchTerm ||
        note.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        note.content.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesTag =
        !selectedTag || note.tags.some((tag) => tag.id === selectedTag);

      return matchesSearch && matchesTag;
    });
  }, [favoriteNotes, searchTerm, selectedTag]);

  const handleNoteSelect = (noteId: string) => {
    router.push(`/dashboard/notes/${noteId}`);
  };

  const handleNewNote = () => {
    router.push("/dashboard/notes/new");
  };

  const handleTagSelect = (tagId: string) => {
    setSelectedTag(tagId === selectedTag ? null : tagId);
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="space-y-4 sm:space-y-6 p-3 sm:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight mb-1 flex items-center">
            <Star className="mr-2 h-6 w-6 text-yellow-400" />
            Favorites
          </h1>
          <p className="text-sm text-muted-foreground">
            {loading
              ? "Loading notes..."
              : `${displayedNotes.length} favorite notes`}
          </p>
        </div>

        <div className="flex gap-2 sm:gap-4 items-center">
          <div className="relative w-full max-w-xs">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search favorites..."
              className="pl-9 h-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm("")}
                className="absolute right-2.5 top-2.5 text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <Button
            className="flex items-center gap-2 shadow-sm"
            onClick={handleNewNote}
          >
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">New Note</span>
            <span className="sm:hidden">New</span>
          </Button>
        </div>
      </div>

      {/* Popular Tags Section */}
      {tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          <div className="flex items-center mr-1">
            <TagIcon className="h-4 w-4 mr-1.5 text-muted-foreground" />
            <span className="text-sm font-medium">Filter by:</span>
          </div>
          {tags.map((tag) => (
            <Badge
              key={tag.id}
              variant={selectedTag === tag.id ? "default" : "outline"}
              className={cn(
                "cursor-pointer hover:bg-secondary/80",
                selectedTag === tag.id ? "bg-primary hover:bg-primary/90" : ""
              )}
              onClick={() => handleTagSelect(tag.id)}
            >
              {tag.name}
            </Badge>
          ))}
          {selectedTag && (
            <Button
              variant="ghost"
              size="sm"
              className="h-6 text-xs px-2"
              onClick={() => setSelectedTag(null)}
            >
              Clear filter
            </Button>
          )}
        </div>
      )}

      <Separator className="my-2 sm:my-4" />

      {/* Grid of notes */}
      <div className="grid gap-4 sm:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {/* Empty state */}
        {!loading && displayedNotes.length === 0 && (
          <Card className="col-span-full flex flex-col items-center justify-center py-8 sm:py-16 px-4 border-dashed border-2 bg-muted/30">
            <div className="flex flex-col items-center justify-center space-y-4 sm:space-y-6 p-4 text-center max-w-md">
              {searchTerm || selectedTag ? (
                <>
                  <div className="rounded-full bg-muted p-4 sm:p-5">
                    <Search className="h-8 w-8 sm:h-10 sm:w-10 text-muted-foreground" />
                  </div>
                  <div className="space-y-2">
                    <CardTitle className="text-xl sm:text-2xl">
                      No matching favorites found
                    </CardTitle>
                    <CardDescription className="text-sm sm:text-base">
                      Try adjusting your search or filter to find what you're
                      looking for.
                    </CardDescription>
                  </div>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setSearchTerm("");
                      setSelectedTag(null);
                    }}
                  >
                    Clear search and filters
                  </Button>
                </>
              ) : (
                <>
                  <div className="rounded-full bg-yellow-100 p-4 sm:p-5 ring-2 sm:ring-4 ring-yellow-200">
                    <Star className="h-8 w-8 sm:h-12 sm:w-12 text-yellow-400" />
                  </div>
                  <div className="space-y-2">
                    <CardTitle className="text-xl sm:text-2xl">
                      No favorite notes yet
                    </CardTitle>
                    <CardDescription className="text-sm sm:text-base">
                      Star your important notes to access them quickly from this
                      favorites page.
                    </CardDescription>
                  </div>
                  <Button
                    variant="outline"
                    onClick={() => router.push("/dashboard")}
                    className="mt-2"
                  >
                    Go to All Notes
                  </Button>
                </>
              )}
            </div>
          </Card>
        )}

        {/* Show notes */}
        {displayedNotes.map((note) => {
          return (
            <div
              key={note.id}
              className="flex flex-col overflow-hidden hover:shadow-md transition-shadow cursor-pointer border border-border rounded-lg bg-card text-card-foreground group"
              onClick={() => handleNoteSelect(note.id)}
            >
              {/* Header */}
              <div className="p-3 pb-1.5 border-b border-border/40">
                <div className="flex justify-between items-start">
                  <h3 className="text-base font-medium line-clamp-1 group-hover:text-primary transition-colors">
                    {note.title || "Untitled Note"}
                  </h3>
                  <Star className="h-4 w-4 text-yellow-400 fill-yellow-400 flex-shrink-0 ml-2" />
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  {formatDistanceToNow(new Date(note.updatedAt), {
                    addSuffix: true,
                  })}
                </p>
              </div>

              {/* Content */}
              <div className="p-3 pt-2 flex-grow">
                <p className="text-sm text-muted-foreground line-clamp-3">
                  {note.content ? (
                    <span
                      dangerouslySetInnerHTML={{
                        __html:
                          note.content
                            .replace(/<[^>]*>/g, " ")
                            .substring(0, 120) +
                          (note.content.length > 120 ? "\u2026" : ""),
                      }}
                    />
                  ) : (
                    <span className="italic text-muted-foreground/70">
                      No content
                    </span>
                  )}
                </p>
              </div>

              {/* Footer */}
              {note.tags.length > 0 && (
                <div className="px-3 pb-3 pt-0 flex flex-wrap gap-1.5">
                  {note.tags.map((tag) => (
                    <Badge
                      key={tag.id}
                      variant="secondary"
                      className="text-xs py-0"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleTagSelect(tag.id);
                      }}
                    >
                      {tag.name}
                    </Badge>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Scroll to top button */}
      {showScrollTop && (
        <Button
          variant="outline"
          size="icon"
          className="fixed bottom-4 right-4 z-50 bg-background/80 backdrop-blur-sm shadow-md"
          onClick={scrollToTop}
          aria-label="Scroll to top"
        >
          <ArrowUp className="h-4 w-4" />
        </Button>
      )}
    </div>
  );
}
