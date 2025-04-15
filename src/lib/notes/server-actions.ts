"use server";

import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import { revalidatePath } from "next/cache";

/**
 * Get notes with filtering options
 */
export async function getNotes({
  tab = "all",
  tagId,
}: {
  tab?: "all" | "favorites" | "recent";
  tagId?: string;
}) {
  const user = await getCurrentUser();

  if (!user) {
    throw new Error("Not authenticated");
  }

  const notes = await prisma.note.findMany({
    where: {
      isArchived: false,
      userId: user.id,
      ...(tab === "favorites" && { isFavorite: true }),
      ...(tagId && {
        tags: {
          some: {
            id: tagId,
          },
        },
      }),
    },
    include: {
      tags: true,
    },
    orderBy: {
      updatedAt: "desc",
    },
    ...(tab === "recent" && { take: 5 }),
  });

  // Format dates for serialization
  return notes.map((note) => ({
    ...note,
    createdAt: note.createdAt.toISOString(),
    updatedAt: note.updatedAt.toISOString(),
  }));
}

/**
 * Get a specific note by ID
 */
export async function getNote(id: string) {
  const user = await getCurrentUser();

  if (!user) {
    throw new Error("Not authenticated");
  }

  const note = await prisma.note.findUnique({
    where: {
      id,
      userId: user.id,
    },
    include: {
      tags: true,
    },
  });

  if (!note) {
    return null;
  }

  // Format dates for serialization
  return {
    ...note,
    createdAt: note.createdAt.toISOString(),
    updatedAt: note.updatedAt.toISOString(),
  };
}

/**
 * Get all tags
 */
export async function getTags() {
  const user = await getCurrentUser();

  if (!user) {
    throw new Error("Not authenticated");
  }

  return prisma.tag.findMany({
    where: {
      userId: user.id,
    },
  });
}

/**
 * Get note count
 */
export async function getNoteCount() {
  const user = await getCurrentUser();

  if (!user) {
    throw new Error("Not authenticated");
  }

  return prisma.note.count({
    where: {
      isArchived: false,
      userId: user.id,
    },
  });
}

/**
 * Create a new note
 */
export async function createNote({
  title,
  content,
  tagIds,
}: {
  title: string;
  content: string;
  tagIds?: string[];
}) {
  const user = await getCurrentUser();

  if (!user) {
    throw new Error("Not authenticated");
  }

  const note = await prisma.note.create({
    data: {
      title: title || "Untitled Note",
      content: content || "",
      userId: user.id,
      tags: tagIds?.length
        ? {
            connect: tagIds.map((id: string) => ({ id })),
          }
        : undefined,
    },
    include: {
      tags: true,
    },
  });

  // Revalidate the notes list so ServerNotesList component updates
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/notes");

  return {
    ...note,
    createdAt: note.createdAt.toISOString(),
    updatedAt: note.updatedAt.toISOString(),
  };
}

/**
 * Update an existing note
 */
export async function updateNote(
  id: string,
  {
    title,
    content,
    tagIds,
  }: { title: string; content: string; tagIds?: string[] }
) {
  const user = await getCurrentUser();

  if (!user) {
    throw new Error("Not authenticated");
  }

  const note = await prisma.note.update({
    where: {
      id,
      userId: user.id,
    },
    data: {
      title,
      content,
      updatedAt: new Date(),
      tags: {
        set: [], // First disconnect all tags
        connect: tagIds?.map((tagId) => ({ id: tagId })) || [],
      },
    },
    include: {
      tags: true,
    },
  });

  // Revalidate the notes list so ServerNotesList component updates
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/notes");

  return {
    ...note,
    createdAt: note.createdAt.toISOString(),
    updatedAt: note.updatedAt.toISOString(),
  };
}
