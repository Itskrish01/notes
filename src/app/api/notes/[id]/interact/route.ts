import { getCurrentUser } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { v4 as uuidv4 } from "uuid";

// Handle note interactions (likes/dislikes)
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { action } = await request.json();

    if (!["like", "dislike"].includes(action)) {
      return NextResponse.json(
        { error: "Invalid action. Must be 'like' or 'dislike'" },
        { status: 400 }
      );
    }

    // Verify note exists and is public
    const note = await prisma.note.findUnique({
      where: {
        id,
        isPublic: true,
      },
    });

    if (!note) {
      return NextResponse.json(
        { error: "Note not found or not public" },
        { status: 404 }
      );
    }

    // Get current user if logged in
    const user = await getCurrentUser();

    // Generate or retrieve session ID for anonymous users
    let sessionId: string | null = null;
    if (!user) {
      const cookieStore = await cookies();
      const sessionCookie = cookieStore.get("note_session_id");
      sessionId = sessionCookie?.value || null;

      if (!sessionId) {
        sessionId = uuidv4();
        // This will set the cookie for the response
        cookieStore.set("note_session_id", sessionId, {
          maxAge: 60 * 60 * 24 * 365, // 1 year
          path: "/",
          sameSite: "lax",
        });
      }
    }

    // Find existing interaction
    const existingInteraction = await prisma.noteInteraction.findFirst({
      where: {
        noteId: id,
        ...(user ? { userId: user.id } : { sessionId }),
      },
    });

    if (existingInteraction) {
      // If the action is the same, remove the interaction (toggle off)
      if (existingInteraction.action === action) {
        await prisma.noteInteraction.delete({
          where: {
            id: existingInteraction.id,
          },
        });

        // Count likes and dislikes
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

        return NextResponse.json({
          message: `${action} removed`,
          likes,
          dislikes,
          currentUserAction: null,
        });
      } else {
        // If the action is different, update the interaction
        await prisma.noteInteraction.update({
          where: {
            id: existingInteraction.id,
          },
          data: {
            action,
          },
        });
      }
    } else {
      // Create new interaction
      await prisma.noteInteraction.create({
        data: {
          noteId: id,
          action,
          userId: user?.id,
          sessionId: !user ? sessionId : null,
        },
      });
    }

    // Count likes and dislikes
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

    return NextResponse.json({
      message: `${action} recorded`,
      likes,
      dislikes,
      currentUserAction: action,
    });
  } catch (error) {
    console.error("Error handling note interaction:", error);
    return NextResponse.json(
      { error: "Failed to record interaction" },
      { status: 500 }
    );
  }
}

// Get interaction counts and current user's interaction
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Verify note exists and is public
    const note = await prisma.note.findUnique({
      where: {
        id,
        isPublic: true,
      },
    });

    if (!note) {
      return NextResponse.json(
        { error: "Note not found or not public" },
        { status: 404 }
      );
    }

    // Get current user if logged in
    const user = await getCurrentUser();

    // For anonymous users, get session ID from cookie
    let sessionId: string | null = null;
    if (!user) {
      sessionId = (await cookies()).get("note_session_id")?.value || null;
    }

    // Count likes and dislikes
    const [likes, dislikes, currentUserInteraction] = await Promise.all([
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
      user || sessionId
        ? prisma.noteInteraction.findFirst({
            where: {
              noteId: id,
              ...(user ? { userId: user.id } : { sessionId }),
            },
          })
        : null,
    ]);

    return NextResponse.json({
      likes,
      dislikes,
      currentUserAction: currentUserInteraction?.action || null,
    });
  } catch (error) {
    console.error("Error getting note interactions:", error);
    return NextResponse.json(
      { error: "Failed to get interactions" },
      { status: 500 }
    );
  }
}
