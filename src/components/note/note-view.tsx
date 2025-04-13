"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useNotes } from "@/hooks/use-notes";
import { formatDistanceToNow } from "date-fns";
import { Edit, Archive, Trash2, ArrowLeft } from "lucide-react";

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
  const { fetchNote, toggleArchiveNote, deleteNote } = useNotes();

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
      router.push("/dashboard");
    }
  };

  const handleDelete = async () => {
    if (note) {
      const success = await deleteNote(noteId);
      if (success) {
        router.push("/dashboard");
      }
    }
  };

  const handleBack = () => {
    router.push("/dashboard");
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-[70vh]">
        <div className="animate-pulse">Loading note...</div>
      </div>
    );
  }

  if (!note) {
    return (
      <div className="flex flex-col items-center justify-center h-[70vh]">
        <h2 className="text-xl font-semibold mb-2">Note not found</h2>
        <p className="text-muted-foreground mb-4">
          This note might have been deleted or archived.
        </p>
        <Button onClick={handleBack}>Back to dashboard</Button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center mb-8">
        <Button variant="ghost" size="sm" onClick={handleBack} className="mr-2">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>
        <div className="ml-auto flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            className="flex items-center gap-1"
            onClick={handleEdit}
          >
            <Edit className="h-4 w-4" />
            <span>Edit</span>
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="flex items-center gap-1"
            onClick={handleArchive}
          >
            <Archive className="h-4 w-4" />
            <span>Archive</span>
          </Button>
          <Button
            variant="destructive"
            size="sm"
            className="flex items-center gap-1"
            onClick={handleDelete}
          >
            <Trash2 className="h-4 w-4" />
            <span>Delete</span>
          </Button>
        </div>
      </div>

      <div className="bg-card border rounded-lg shadow-sm overflow-hidden">
        <div className="p-6">
          <h1 className="text-3xl font-bold mb-4">{note.title}</h1>

          {note.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-6">
              {note.tags.map((tag: Tag) => (
                <Badge key={tag.id} variant="secondary">
                  {tag.name}
                </Badge>
              ))}
            </div>
          )}

          <div className="text-sm text-muted-foreground mb-6">
            Last updated{" "}
            {formatDistanceToNow(new Date(note.updatedAt), { addSuffix: true })}
          </div>

          <div className="prose dark:prose-invert max-w-none">
            <div dangerouslySetInnerHTML={{ __html: note.content }} />
          </div>
        </div>
      </div>
    </div>
  );
}
