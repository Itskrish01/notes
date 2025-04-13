"use client";

import { useParams } from "next/navigation";
import { NoteEditor } from "@/components/note/note-editor";

export default function EditNotePage() {
  const params = useParams<{ id: string }>();
  const noteId = params?.id || "";

  if (!noteId) {
    return <div>Invalid note ID</div>;
  }

  return <NoteEditor noteId={noteId} />;
}
