"use client";

import { useState, useEffect, useCallback } from "react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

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
  isPublic: boolean;
  createdAt: string;
  updatedAt: string;
  userId: string;
  tags: Tag[];
}

export function useNotes() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedNote, setSelectedNote] = useState<Note | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const router = useRouter();

  // Create a new note
  const createNote = useCallback(
    async (note: { title: string; content: string; tagIds?: string[] }) => {
      try {
        setLoading(true);
        const response = await fetch("/api/notes", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(note),
        });

        if (!response.ok) {
          throw new Error("Failed to create note");
        }

        const newNote = await response.json();
        setNotes((prev) => [newNote, ...prev]);
        toast.success("Note created successfully");
        return newNote;
      } catch (error) {
        console.error("Error creating note:", error);
        toast.error("Failed to create note");
        return null;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  // Update a note
  const updateNote = useCallback(
    async (
      id: string,
      note: { title: string; content: string; tagIds?: string[] }
    ) => {
      try {
        setLoading(true);
        const response = await fetch(`/api/notes/${id}`, {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(note),
        });

        if (!response.ok) {
          throw new Error("Failed to update note");
        }

        const updatedNote = await response.json();

        setNotes((prev) => prev.map((n) => (n.id === id ? updatedNote : n)));

        if (selectedNote?.id === id) {
          setSelectedNote(updatedNote);
        }

        toast.success("Note updated successfully");
        return updatedNote;
      } catch (error) {
        console.error("Error updating note:", error);
        toast.error("Failed to update note");
        return null;
      } finally {
        setLoading(false);
      }
    },
    [selectedNote]
  );

  // Delete a note
  const deleteNote = useCallback(
    async (id: string) => {
      try {
        setLoading(true);
        const response = await fetch(`/api/notes/${id}`, {
          method: "DELETE",
        });

        if (!response.ok) {
          throw new Error("Failed to delete note");
        }

        setNotes((prev) => prev.filter((note) => note.id !== id));

        if (selectedNote?.id === id) {
          setSelectedNote(null);
        }

        toast.success("Note deleted successfully");
        return true;
      } catch (error) {
        console.error("Error deleting note:", error);
        toast.error("Failed to delete note");
        return false;
      } finally {
        setLoading(false);
      }
    },
    [selectedNote]
  );

  // Archive/unarchive a note
  const toggleArchiveNote = useCallback(
    async (id: string, isArchived: boolean) => {
      try {
        setLoading(true);
        const response = await fetch(`/api/notes/${id}/archive`, {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ isArchived }),
        });

        if (!response.ok) {
          throw new Error(
            `Failed to ${isArchived ? "archive" : "unarchive"} note`
          );
        }

        const updatedNote = await response.json();

        setNotes((prev) => prev.filter((note) => note.id !== id));

        if (selectedNote?.id === id) {
          setSelectedNote(null);
        }

        toast.success(
          `Note ${isArchived ? "archived" : "unarchived"} successfully`
        );
        router.refresh();
        return updatedNote;
      } catch (error) {
        console.error(
          `Error ${isArchived ? "archiving" : "unarchiving"} note:`,
          error
        );
        toast.error(`Failed to ${isArchived ? "archive" : "unarchive"} note`);
        return null;
      } finally {
        setLoading(false);
      }
    },
    [selectedNote, router]
  );

  // Toggle favorite status of a note
  const toggleFavoriteNote = useCallback(
    async (id: string, isFavorite: boolean) => {
      try {
        setLoading(true);
        const response = await fetch(`/api/notes/${id}/favorite`, {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ isFavorite }),
        });

        if (!response.ok) {
          throw new Error(
            `Failed to ${isFavorite ? "favorite" : "unfavorite"} note`
          );
        }

        const updatedNote = await response.json();

        setNotes((prev) =>
          prev.map((note) => (note.id === id ? updatedNote : note))
        );

        if (selectedNote?.id === id) {
          setSelectedNote(updatedNote);
        }

        toast.success(
          `Note ${
            isFavorite ? "added to" : "removed from"
          } favorites successfully`
        );
        return updatedNote;
      } catch (error) {
        console.error(
          `Error ${isFavorite ? "favoriting" : "unfavoriting"} note:`,
          error
        );
        toast.error(`Failed to ${isFavorite ? "favorite" : "unfavorite"} note`);
        return null;
      } finally {
        setLoading(false);
      }
    },
    [selectedNote]
  );

  // Toggle public status of a note
  const togglePublicNote = useCallback(
    async (id: string, isPublic: boolean) => {
      try {
        setLoading(true);
        const response = await fetch(`/api/notes/${id}/public`, {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ isPublic }),
        });

        if (!response.ok) {
          throw new Error(
            `Failed to make note ${isPublic ? "public" : "private"}`
          );
        }

        const updatedNote = await response.json();

        setNotes((prev) =>
          prev.map((note) => (note.id === id ? updatedNote : note))
        );

        if (selectedNote?.id === id) {
          setSelectedNote(updatedNote);
        }

        toast.success(`Note ${isPublic ? "is now public" : "is now private"}`);
        return updatedNote;
      } catch (error) {
        console.error(
          `Error making note ${isPublic ? "public" : "private"}:`,
          error
        );
        toast.error(`Failed to make note ${isPublic ? "public" : "private"}`);
        return null;
      } finally {
        setLoading(false);
      }
    },
    [selectedNote]
  );

  // Initialize new note creation
  const startNewNote = useCallback(() => {
    setSelectedNote(null);
    setIsCreating(true);
  }, []);

  // Cancel new note creation
  const cancelNewNote = useCallback(() => {
    setIsCreating(false);
  }, []);

  return {
    notes,
    loading,
    selectedNote,
    isCreating,
    setSelectedNote,
    createNote,
    updateNote,
    deleteNote,
    toggleArchiveNote,
    toggleFavoriteNote,
    togglePublicNote,
    startNewNote,
    cancelNewNote,
  };
}
