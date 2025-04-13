"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useNotes } from "@/hooks/use-notes";
import { format, formatDistanceToNow } from "date-fns";
import {
  Edit,
  Archive,
  Trash2,
  ArrowLeft,
  Calendar,
  Tag as TagIcon,
  Clock,
  Share,
  Bookmark,
  AlertTriangle,
  Star,
} from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

interface NoteViewProps {
  noteId: string;
}

interface Tag {
  id: string;
  name: string;
}

export function NoteView({ noteId }: NoteViewProps) {
  const [note, setNote] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const { fetchNote, toggleArchiveNote, deleteNote, toggleFavoriteNote } =
    useNotes();

  useEffect(() => {
    const loadNote = async () => {
      setLoading(true);
      const fetchedNote = await fetchNote(noteId);
      if (fetchedNote) {
        setNote(fetchedNote);
      }
      setLoading(false);
    };

    loadNote();
  }, [noteId, fetchNote]);

  const handleEdit = () => {
    router.push(`/dashboard/notes/edit/${noteId}`);
  };

  const handleArchive = async () => {
    if (note) {
      await toggleArchiveNote(noteId, true);
      toast.success("Note archived successfully");
      router.push("/dashboard");
    }
  };

  const handleDelete = async () => {
    if (note) {
      const success = await deleteNote(noteId);
      if (success) {
        toast.success("Note deleted successfully");
        router.push("/dashboard");
      }
    }
  };

  const handleBack = () => {
    router.push("/dashboard");
  };

  const handleShare = () => {
    // Copy a shareable link to clipboard
    navigator.clipboard.writeText(window.location.href);
    toast.success("Link copied to clipboard");
  };

  const handleBookmark = async () => {
    if (note) {
      const updatedNote = await toggleFavoriteNote(noteId, !note.isFavorite);
      if (updatedNote) {
        setNote(updatedNote);
      }
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-[70vh]">
        <div className="flex flex-col items-center gap-2">
          <div className="animate-pulse flex space-x-2">
            <div className="h-3 w-3 bg-muted-foreground/20 rounded-full"></div>
            <div className="h-3 w-3 bg-muted-foreground/30 rounded-full"></div>
            <div className="h-3 w-3 bg-muted-foreground/40 rounded-full"></div>
          </div>
          <span className="text-sm text-muted-foreground">Loading note...</span>
        </div>
      </div>
    );
  }

  if (!note) {
    return (
      <div className="flex flex-col items-center justify-center h-[70vh] px-4 text-center">
        <div className="rounded-full bg-secondary/50 p-4 mb-4">
          <AlertTriangle className="h-8 w-8 text-muted-foreground" />
        </div>
        <h2 className="text-xl font-semibold mb-2">Note not found</h2>
        <p className="text-muted-foreground mb-6 max-w-md">
          This note might have been deleted or archived. If you believe this is
          an error, please try again or return to your dashboard.
        </p>
        <Button onClick={handleBack} size="lg" className="gap-2">
          <ArrowLeft className="h-4 w-4" />
          Back to dashboard
        </Button>
      </div>
    );
  }

  const createdAt = new Date(note.createdAt);
  const updatedAt = new Date(note.updatedAt);
  const isRecent = Date.now() - updatedAt.getTime() < 24 * 60 * 60 * 1000; // Less than 24 hours

  return (
    <TooltipProvider>
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header section with actions */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-4 sm:mb-8">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleBack}
            className="self-start group"
          >
            <ArrowLeft className="h-4 w-4 mr-2 group-hover:-translate-x-0.5 transition-transform" />
            Back
          </Button>

          <div className="flex flex-wrap items-center gap-2 sm:ml-auto">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="flex items-center gap-1"
                  onClick={handleShare}
                >
                  <Share className="h-4 w-4" />
                  <span className="hidden sm:inline">Share</span>
                </Button>
              </TooltipTrigger>
              <TooltipContent>Share this note</TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="flex items-center gap-1"
                  onClick={handleBookmark}
                >
                  <Star
                    className={cn(
                      "h-4 w-4",
                      note.isFavorite && "fill-yellow-400 text-yellow-400"
                    )}
                  />
                  <span className="hidden sm:inline">
                    {note.isFavorite ? "Unfavorite" : "Favorite"}
                  </span>
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                {note.isFavorite ? "Remove from favorites" : "Add to favorites"}
              </TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="flex items-center gap-1"
                  onClick={handleEdit}
                >
                  <Edit className="h-4 w-4" />
                  <span className="hidden sm:inline">Edit</span>
                </Button>
              </TooltipTrigger>
              <TooltipContent>Edit this note</TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="flex items-center gap-1"
                  onClick={handleArchive}
                >
                  <Archive className="h-4 w-4" />
                  <span className="hidden sm:inline">Archive</span>
                </Button>
              </TooltipTrigger>
              <TooltipContent>Archive this note</TooltipContent>
            </Tooltip>

            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  variant="destructive"
                  size="sm"
                  className="flex items-center gap-1"
                >
                  <Trash2 className="h-4 w-4" />
                  <span className="hidden sm:inline">Delete</span>
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This action cannot be undone. This will permanently delete
                    your note and remove it from our servers.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={handleDelete}>
                    Delete
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>

        {/* Main content panel */}
        <div className="bg-card border rounded-lg shadow-sm overflow-hidden">
          {/* Note header */}
          <div className="p-6 sm:p-8 border-b">
            <div className="space-y-4">
              <h1 className="text-2xl sm:text-3xl font-bold break-words">
                {note.title}
              </h1>

              <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                <div className="flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5" />
                  <span
                    className={cn(
                      isRecent && "text-emerald-600 dark:text-emerald-500"
                    )}
                  >
                    Updated{" "}
                    {formatDistanceToNow(updatedAt, { addSuffix: true })}
                  </span>
                </div>

                <span className="text-muted-foreground/30">•</span>

                <div className="flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5" />
                  <span>Created {format(createdAt, "MMM d, yyyy")}</span>
                </div>
              </div>

              {note.tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-2">
                  <TagIcon className="h-4 w-4 text-muted-foreground mt-0.5" />
                  <div className="flex flex-wrap gap-1.5">
                    {note.tags.map((tag: Tag) => (
                      <Badge
                        key={tag.id}
                        variant="secondary"
                        className="rounded-md font-normal"
                      >
                        {tag.name}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Note content */}
          <div className="p-6 sm:p-8">
            <div className="prose dark:prose-invert max-w-none prose-sm sm:prose-base overflow-x-auto prose-img:rounded-md prose-pre:bg-muted prose-pre:text-muted-foreground prose-headings:font-semibold">
              <div dangerouslySetInnerHTML={{ __html: note.content }} />
            </div>
          </div>
        </div>

        {/* Footer element */}
        <div className="text-center text-xs text-muted-foreground pt-6">
          <div className="flex justify-center items-center gap-1">
            <span>
              Last updated on {format(updatedAt, "MMMM d, yyyy 'at' h:mm a")}
            </span>
          </div>
        </div>
      </div>
    </TooltipProvider>
  );
}
