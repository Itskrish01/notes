import { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { PublicNoteView } from "@/components/note/public-note-view";

interface PublicNotePageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({
  params,
}: PublicNotePageProps): Promise<Metadata> {
  const { id } = await params;
  const note = await prisma.note.findUnique({
    where: {
      id,
      isPublic: true,
    },
  });

  if (!note) {
    return {
      title: "Note not found",
      description: "The note you're looking for does not exist or is private.",
    };
  }

  return {
    title: `${note.title} | Notes AI`,
    description: `${note.content.substring(0, 160)}...`,
    openGraph: {
      title: note.title,
      description: note.content.substring(0, 160),
      type: "article",
      publishedTime: note.createdAt.toISOString(),
      modifiedTime: note.updatedAt.toISOString(),
    },
  };
}

export default async function PublicNotePage({ params }: PublicNotePageProps) {
  const { id } = await params;

  // Verify the note exists and is public
  const note = await prisma.note.findUnique({
    where: {
      id,
      isPublic: true,
    },
    include: {
      tags: true,
      user: {
        select: {
          name: true,
          image: true,
        },
      },
    },
  });

  if (!note) {
    notFound();
  }

  // Fetch interactions data server-side
  const [likes, dislikes] = await Promise.all([
    prisma.noteInteraction.count({
      where: {
        noteId: id,
        action: "like",
      },
    }),
    prisma.noteInteraction.count({
      where: {
        noteId: id,
        action: "dislike",
      },
    }),
  ]);

  return (
    <PublicNoteView
      note={note}
      initialLikes={likes}
      initialDislikes={dislikes}
    />
  );
}
