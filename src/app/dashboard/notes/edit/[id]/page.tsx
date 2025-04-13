import { NoteEditor } from "@/components/note/note-editor";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import { redirect } from "next/navigation";
import { notFound } from "next/navigation";

export default async function EditNotePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: noteId } = await params;
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  if (!noteId) {
    return notFound();
  }

  const note = await prisma.note.findUnique({
    where: {
      id: noteId,
      userId: user.id, // Ensure user can only access their own notes
    },
    include: {
      tags: true,
    },
  });

  if (!note) {
    return notFound();
  }

  // Format dates for client-side use
  const initialNote = {
    ...note,
    createdAt: note.createdAt.toISOString(),
    updatedAt: note.updatedAt.toISOString(),
  };

  return <NoteEditor noteId={noteId} initialNote={initialNote} />;
}
