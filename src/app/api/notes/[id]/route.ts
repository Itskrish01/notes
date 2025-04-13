import { getCurrentUser } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

// Get a specific note
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    // Safely access params after all async operations
    const noteId = (await params).id;

    const note = await prisma.note.findUnique({
      where: {
        id: noteId,
        userId: user.id,
      },
      include: {
        tags: true,
      },
    });

    if (!note) {
      return NextResponse.json({ error: "Note not found" }, { status: 404 });
    }

    return NextResponse.json(note);
  } catch (error) {
    console.error("Error fetching note:", error);
    return NextResponse.json(
      { error: "Failed to fetch note" },
      { status: 500 }
    );
  }
}

// Update a note
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    // Safely access params after all async operations
    const noteId = (await params).id;

    const { title, content, tagIds } = await request.json();

    // Verify note belongs to user
    const existingNote = await prisma.note.findUnique({
      where: {
        id: noteId,
        userId: user.id,
      },
    });

    if (!existingNote) {
      return NextResponse.json({ error: "Note not found" }, { status: 404 });
    }

    const updateData: any = {
      title,
      content,
      updatedAt: new Date(),
    };

    // Prepare transaction for updating note and tags
    const note = await prisma.$transaction(async (tx) => {
      // Update the note
      const updatedNote = await tx.note.update({
        where: {
          id: noteId,
        },
        data: updateData,
        include: {
          tags: true,
        },
      });

      // If tagIds is provided, update the tags
      if (tagIds) {
        // Disconnect all existing tags
        await tx.note.update({
          where: {
            id: noteId,
          },
          data: {
            tags: {
              set: [],
            },
          },
        });

        // Connect new tags
        if (tagIds.length > 0) {
          await tx.note.update({
            where: {
              id: noteId,
            },
            data: {
              tags: {
                connect: tagIds.map((id: string) => ({ id })),
              },
            },
          });
        }

        // Fetch the note with updated tags
        return await tx.note.findUnique({
          where: {
            id: noteId,
          },
          include: {
            tags: true,
          },
        });
      }

      return updatedNote;
    });

    return NextResponse.json(note);
  } catch (error) {
    console.error("Error updating note:", error);
    return NextResponse.json(
      { error: "Failed to update note" },
      { status: 500 }
    );
  }
}

// Delete a note
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    // Safely access params after all async operations
    const noteId = (await params).id;

    // Verify note belongs to user
    const existingNote = await prisma.note.findUnique({
      where: {
        id: noteId,
        userId: user.id,
      },
    });

    if (!existingNote) {
      return NextResponse.json({ error: "Note not found" }, { status: 404 });
    }

    await prisma.note.delete({
      where: {
        id: noteId,
      },
    });

    return NextResponse.json({ message: "Note deleted successfully" });
  } catch (error) {
    console.error("Error deleting note:", error);
    return NextResponse.json(
      { error: "Failed to delete note" },
      { status: 500 }
    );
  }
}
