"use client";

import { NoteEditor } from "@/components/note/note-editor";
import { createNote } from "@/lib/notes/server-actions";

export default function NewNotePage() {
  return <NoteEditor isCreating={true} serverCreateNote={createNote} />;
}
