"use client";

import { useParams } from "next/navigation";
import { NoteView } from "@/components/note/note-view";

export default function NotePage() {
  const params = useParams<{ id: string }>();
  const noteId = params?.id || "";

  if (!noteId) {
    return <div>Invalid note ID</div>;
  }

  return (
    <div className="p-4">
      <NoteView noteId={noteId} />
    </div>
  );
}
