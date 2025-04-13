import { getCurrentUser } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

// Get all archived notes for the current user
export async function GET() {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const notes = await prisma.note.findMany({
      where: {
        userId: user.id,
        isArchived: true,
      },
      include: {
        tags: true,
      },
      orderBy: {
        updatedAt: "desc",
      },
    });

    return NextResponse.json(notes);
  } catch (error) {
    console.error("Error fetching archived notes:", error);
    return NextResponse.json(
      { error: "Failed to fetch archived notes" },
      { status: 500 }
    );
  }
}
