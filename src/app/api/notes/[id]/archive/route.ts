import { getCurrentUser } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

interface RouteParams {
  params: {
    id: string;
  };
}

// Archive or unarchive a note
export async function PATCH(request: NextRequest, { params }: RouteParams) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const { isArchived } = await request.json();

    // Verify note belongs to user
    const existingNote = await prisma.note.findUnique({
      where: {
        id: params.id,
        userId: user.id,
      },
    });

    if (!existingNote) {
      return NextResponse.json({ error: "Note not found" }, { status: 404 });
    }

    const note = await prisma.note.update({
      where: {
        id: params.id,
      },
      data: {
        isArchived,
        updatedAt: new Date(),
      },
      include: {
        tags: true,
      },
    });

    return NextResponse.json(note);
  } catch (error) {
    console.error("Error updating note archive status:", error);
    return NextResponse.json(
      { error: "Failed to update note archive status" },
      { status: 500 }
    );
  }
}
