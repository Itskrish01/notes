"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Star, Edit, Archive, Trash2 } from "lucide-react";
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

interface NoteActionButtonsProps {
  note: {
    id: string;
    title: string;
    isFavorite: boolean;
    isArchived?: boolean;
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
  const router = useRouter();
  const { toggleFavoriteNote, toggleArchiveNote, deleteNote } = useNotes();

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
