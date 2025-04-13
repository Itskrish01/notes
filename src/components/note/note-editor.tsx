"use client";

import { useState, useEffect, useCallback } from "react";
import { TiptapEditor } from "@/components/editor/tiptap-editor";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog";
import { ArrowLeft, Check, Plus, Tag as TagIcon, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useNotes } from "@/hooks/use-notes";
import { useTags } from "@/hooks/use-tags";
import { toast } from "sonner";

interface NoteEditorProps {
  noteId?: string;
  isCreating?: boolean;
  onCancel?: () => void;
}

interface Tag {
  id: string;
  name: string;
  count: number;
}

export function NoteEditor({
  noteId,
  isCreating = false,
  onCancel,
}: NoteEditorProps) {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [selectedTagIds, setSelectedTagIds] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [tagDialogOpen, setTagDialogOpen] = useState(false);
  const [newTagName, setNewTagName] = useState("");

  const router = useRouter();
  const { fetchNote, createNote, updateNote } = useNotes();
  const { tags, createTag } = useTags();

  // Fetch note data if editing an existing note
  useEffect(() => {
    if (noteId && !isCreating) {
      const loadNote = async () => {
        const note = await fetchNote(noteId);
        if (note) {
          setTitle(note.title);
          setContent(note.content);
          setSelectedTagIds(note.tags.map((tag: { id: string }) => tag.id));
        }
      };

      loadNote();
    }
  }, [noteId, isCreating, fetchNote]);

  // Handle saving the note (create or update)
  const handleSave = useCallback(async () => {
    if (!title.trim()) {
      toast.error("Title cannot be empty");
      return;
    }

    setSaving(true);

    try {
      if (isCreating) {
        const newNote = await createNote({
          title,
          content,
          tagIds: selectedTagIds,
        });

        if (newNote) {
          router.push(`/dashboard/notes/${newNote.id}`);
          toast.success("Note created successfully");
        }
      } else if (noteId) {
        await updateNote(noteId, {
          title,
          content,
          tagIds: selectedTagIds,
        });
        router.push(`/dashboard/notes/${noteId}`);
        toast.success("Note updated successfully");
      }
    } finally {
      setSaving(false);
    }
  }, [
    title,
    content,
    selectedTagIds,
    isCreating,
    noteId,
    createNote,
    updateNote,
    router,
  ]);

  // Handle tag selection
  const handleTagSelect = (tagId: string) => {
    setSelectedTagIds((prev) =>
      prev.includes(tagId)
        ? prev.filter((id) => id !== tagId)
        : [...prev, tagId]
    );
  };

  // Handle creating a new tag
  const handleCreateTag = async () => {
    if (!newTagName.trim()) return;

    const tag = await createTag(newTagName.trim());
    if (tag) {
      setSelectedTagIds((prev) => [...prev, tag.id]);
      setNewTagName("");
      setTagDialogOpen(false);
    }
  };

  const handleCancel = () => {
    if (isCreating) {
      router.push("/dashboard");
    } else if (noteId) {
      router.push(`/dashboard/notes/${noteId}`);
    }
  };

  return (
    <div className="flex flex-col h-full max-w-5xl mx-auto">
      <div className="mb-4 flex items-center">
        <Button
          variant="ghost"
          size="sm"
          onClick={handleCancel}
          className="mr-2"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>
        <h1 className="text-2xl font-bold">
          {isCreating ? "Create New Note" : "Edit Note"}
        </h1>
        <div className="ml-auto flex gap-2">
          <Dialog open={tagDialogOpen} onOpenChange={setTagDialogOpen}>
            <DialogTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className="flex items-center gap-1"
              >
                <TagIcon className="h-4 w-4" />
                <span>Manage Tags</span>
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Manage Tags</DialogTitle>
              </DialogHeader>
              <div className="mt-4 space-y-4">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newTagName}
                    onChange={(e) => setNewTagName(e.target.value)}
                    className="flex-1 rounded-md border px-3 py-2 text-sm"
                    placeholder="New tag name"
                  />
                  <Button size="sm" onClick={handleCreateTag}>
                    <Plus className="h-4 w-4 mr-1" /> Add
                  </Button>
                </div>
                <div className="grid grid-cols-1 gap-2 max-h-[300px] overflow-y-auto">
                  {tags.map((tag) => (
                    <div
                      key={tag.id}
                      className="flex items-center justify-between rounded-md p-2 hover:bg-secondary"
                    >
                      <span>{tag.name}</span>
                      <Button
                        variant={
                          selectedTagIds.includes(tag.id)
                            ? "default"
                            : "outline"
                        }
                        size="sm"
                        onClick={() => handleTagSelect(tag.id)}
                      >
                        {selectedTagIds.includes(tag.id) ? (
                          <>
                            <Check className="h-4 w-4 mr-1" /> Selected
                          </>
                        ) : (
                          "Select"
                        )}
                      </Button>
                    </div>
                  ))}
                </div>
                <div className="flex justify-end mt-4">
                  <DialogClose asChild>
                    <Button variant="outline">Done</Button>
                  </DialogClose>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {selectedTagIds.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-4">
          {selectedTagIds.map((tagId) => {
            const tag = tags.find((t) => t.id === tagId);
            if (!tag) return null;

            return (
              <Badge
                key={tagId}
                variant="secondary"
                className="flex items-center gap-1"
              >
                {tag.name}
                <button
                  onClick={() => handleTagSelect(tagId)}
                  className="text-muted-foreground hover:text-foreground ml-1"
                >
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            );
          })}
        </div>
      )}

      <div className="flex-1 overflow-auto bg-card border rounded-lg shadow-sm">
        <TiptapEditor
          content={content}
          onChange={setContent}
          title={title}
          onTitleChange={setTitle}
          onSave={handleSave}
          saving={saving}
          autofocus={isCreating}
        />
      </div>
    </div>
  );
}
