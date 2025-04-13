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
  BookOpen,
  Clock,
  ScrollText,
  Search,
  Tag as TagIcon,
  Calendar,
  Lightbulb,
  ArrowUp,
  Sparkles,
  X,
  Edit,
  FolderArchive,
  Star,
} from "lucide-react";
import { useNotes } from "@/hooks/use-notes";
import { useState, useEffect, useMemo } from "react";
import { formatDistanceToNow } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { useRouter, useSearchParams } from "next/navigation";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { useTags } from "@/hooks/use-tags";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { NoteList } from "@/components/note/note-list";

export default function DashboardPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const tab = searchParams?.get("tab") || "all";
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

  const filteredNotes = useMemo(() => {
    if (!notes) return [];

    if (tab === "all") return notes.filter((note) => !note.isArchived);
    if (tab === "recent")
      return notes
        .filter((note) => !note.isArchived)
        .sort(
          (a, b) =>
            new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
        )
        .slice(0, 5);
    if (tab === "favorites")
      return notes.filter((note) => !note.isArchived && note.isFavorite);

    return notes.filter((note) => !note.isArchived);
  }, [notes, tab]);

  const filteredNotesBasedOnSearch = notes.filter((note) => {
    const matchesSearch =
      !searchTerm ||
      note.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      note.content.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesTag =
      !selectedTag || note.tags.some((tag) => tag.id === selectedTag);

    return matchesSearch && matchesTag;
  });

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
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight mb-1">
            My Notes
          </h1>
          <p className="text-sm text-muted-foreground">
            {loading
              ? "Loading notes..."
              : `${filteredNotes.length} notes available`}
          </p>
        </div>

        <div className="flex gap-2 sm:gap-4 items-center">
          <div className="relative w-full max-w-xs">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search notes..."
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
              {tag.count && (
                <span className="ml-1 text-xs opacity-70">({tag.count})</span>
              )}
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
        {!loading && filteredNotes.length === 0 && (
          <Card className="col-span-full flex flex-col items-center justify-center py-8 sm:py-16 px-4 border-dashed border-2 bg-muted/30">
            <div className="flex flex-col items-center justify-center space-y-4 sm:space-y-6 p-4 text-center max-w-md">
              {searchTerm || selectedTag ? (
                <>
                  <div className="rounded-full bg-muted p-4 sm:p-5">
                    <Search className="h-8 w-8 sm:h-10 sm:w-10 text-muted-foreground" />
                  </div>
                  <div className="space-y-2">
                    <CardTitle className="text-xl sm:text-2xl">
                      No matching notes found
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
                  <div className="rounded-full bg-primary/10 p-4 sm:p-5 ring-2 sm:ring-4 ring-primary/5">
                    <ScrollText className="h-8 w-8 sm:h-12 sm:w-12 text-primary" />
                  </div>
                  <div className="space-y-2">
                    <CardTitle className="text-xl sm:text-2xl">
                      Your notes journey begins here
                    </CardTitle>
                    <CardDescription className="text-sm sm:text-base">
                      Create your first note to start organizing your thoughts,
                      ideas, and inspirations in one beautiful place.
                    </CardDescription>
                  </div>
                  <Button
                    size="default"
                    className="mt-2 flex items-center gap-2"
                    onClick={handleNewNote}
                  >
                    <Plus className="h-4 w-4" /> Create Your First Note
                  </Button>
                </>
              )}
            </div>
          </Card>
        )}

        {/* Show notes */}
        {filteredNotes.map((note) => {
          const isRecent =
            Date.now() - new Date(note.updatedAt).getTime() <
            24 * 60 * 60 * 1000;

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
              <CardHeader className="pb-2 pt-4">
                <div className="flex items-start justify-between">
                  <CardTitle className="text-lg sm:text-xl line-clamp-1  group-hover:text-primary transition-colors">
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
                            .substring(0, 120) +
                          (note.content.length > 120 ? "\u2026" : ""),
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

      {/* Scroll to top button */}
      {showScrollTop && (
        <button
          onClick={scrollToTop}
          className="fixed bottom-6 right-6 rounded-full bg-primary text-primary-foreground p-3 shadow-md hover:bg-primary/90 transition-all z-10"
          aria-label="Scroll to top"
        >
          <ArrowUp className="h-5 w-5" />
        </button>
      )}
    </div>
  );
}
