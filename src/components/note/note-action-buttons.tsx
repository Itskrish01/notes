"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Star, Edit, Archive, Trash2, Globe, Lock, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { cn } from "@/lib/utils";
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
import { useNotes } from "@/hooks/use-notes";
import { toast } from "sonner";

interface NoteActionButtonsProps {
  note: {
    id: string;
    title: string;
    isFavorite: boolean;
    isArchived?: boolean;
    isPublic?: boolean;
    content?: string;
    createdAt?: Date | string;
    updatedAt?: Date | string;
    tags?: Array<{ id: string; name: string }>;
    [key: string]: any;
  };
  className?: string;
}

export function NoteActionButtons({ note, className }: NoteActionButtonsProps) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [isArchiving, setIsArchiving] = useState(false);
  const [isFavoriting, setIsFavoriting] = useState(false);
  const [isTogglingPublic, setIsTogglingPublic] = useState(false);
  const [isCopying, setIsCopying] = useState(false);
  const router = useRouter();
  const {
    toggleFavoriteNote,
    toggleArchiveNote,
    deleteNote,
    togglePublicNote,
  } = useNotes();

  // Toggle favorite status
  const handleFavorite = async () => {
    if (isFavoriting) return;

    try {
      setIsFavoriting(true);
      await toggleFavoriteNote(note.id, !note.isFavorite);
      router.refresh();
    } catch (error) {
      console.error(error);
    } finally {
      setIsFavoriting(false);
    }
  };

  // Archive note
  const handleArchive = async () => {
    if (isArchiving) return;

    try {
      setIsArchiving(true);
      await toggleArchiveNote(note.id, true);
      router.push("/dashboard");
    } catch (error) {
      console.error(error);
    } finally {
      setIsArchiving(false);
    }
  };

  // Delete note
  const handleDelete = async () => {
    if (isDeleting) return;

    try {
      setIsDeleting(true);
      await deleteNote(note.id);
      router.push("/dashboard");
    } catch (error) {
      console.error(error);
    } finally {
      setIsDeleting(false);
    }
  };

  // Toggle public status
  const handleTogglePublic = async () => {
    if (isTogglingPublic) return;

    try {
      setIsTogglingPublic(true);
      await togglePublicNote(note.id, !note.isPublic);
      router.refresh();
    } catch (error) {
      console.error(error);
    } finally {
      setIsTogglingPublic(false);
    }
  };

  // Copy public link to clipboard
  const handleShare = async () => {
    if (isCopying) return;

    try {
      setIsCopying(true);
      const url = `${window.location.origin}/n/${note.id}`;
      await navigator.clipboard.writeText(url);
      toast.success("Link copied to clipboard");
    } catch (error) {
      console.error(error);
      toast.error("Failed to copy link");
    } finally {
      setIsCopying(false);
    }
  };

  return (
    <TooltipProvider>
      <div className={cn("flex flex-wrap items-center gap-2", className)}>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              className="flex items-center gap-1"
              onClick={handleFavorite}
              disabled={isFavoriting}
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
              onClick={handleTogglePublic}
              disabled={isTogglingPublic}
            >
              {note.isPublic ? (
                <>
                  <Globe className="h-4 w-4" />
                  <span className="hidden sm:inline">Public</span>
                </>
              ) : (
                <>
                  <Lock className="h-4 w-4" />
                  <span className="hidden sm:inline">Private</span>
                </>
              )}
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            {note.isPublic ? "Make this note private" : "Make this note public"}
          </TooltipContent>
        </Tooltip>

        {note.isPublic && (
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className="flex items-center gap-1"
                onClick={handleShare}
                disabled={isCopying}
              >
                <Share2 className="h-4 w-4" />
                <span className="hidden sm:inline">Share</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent>Copy public link to clipboard</TooltipContent>
          </Tooltip>
        )}

        <Tooltip>
          <TooltipTrigger asChild>
            <Link href={`/dashboard/notes/edit/${note.id}`}>
              <Button
                variant="outline"
                size="sm"
                className="flex items-center gap-1"
              >
                <Edit className="h-4 w-4" />
                <span className="hidden sm:inline">Edit</span>
              </Button>
            </Link>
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
              disabled={isArchiving}
            >
              <Archive className="h-4 w-4" />
              <span className="hidden sm:inline">Archive</span>
            </Button>
          </TooltipTrigger>
          <TooltipContent>Archive this note</TooltipContent>
        </Tooltip>

        <AlertDialog>
          <Tooltip>
            <TooltipTrigger asChild>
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
            </TooltipTrigger>
            <TooltipContent>Delete this note</TooltipContent>
          </Tooltip>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
              <AlertDialogDescription>
                This action cannot be undone. This will permanently delete your
                note and remove it from our servers.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                asChild
                onClick={(e) => {
                  e.preventDefault();
                  handleDelete();
                }}
              >
                <Button variant="destructive" disabled={isDeleting}>
                  Delete
                </Button>
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </TooltipProvider>
  );
}
