import { getCurrentUser } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

// Toggle public status
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    const { id } = await params;

    if (!user) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    // Get the request body
    const { isPublic } = await request.json();

    // Verify note belongs to user
    const existingNote = await prisma.note.findUnique({
      where: {
        id,
        userId: user.id,
      },
    });

    if (!existingNote) {
      return NextResponse.json({ error: "Note not found" }, { status: 404 });
    }

    // Update public status
    const updatedNote = await prisma.note.update({
      where: {
        id,
      },
      data: {
        isPublic,
        updatedAt: new Date(),
      },
      include: {
        tags: true,
      },
    });

    return NextResponse.json(updatedNote);
  } catch (error) {
    console.error("Error toggling public status:", error);
    return NextResponse.json(
      { error: "Failed to toggle public status" },
      { status: 500 }
    );
  }
}
