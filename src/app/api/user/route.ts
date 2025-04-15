import { getCurrentUser } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

// Get user data including credits
export async function GET() {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    // Fetch user with credits and payment history
    const userData = await prisma.user.findUnique({
      where: {
        id: user.id,
      },
      include: {
        credits: true,
        payments: {
          orderBy: {
            createdAt: "desc",
          },
          take: 5, // Get the 5 most recent payments
        },
        accounts: {
          select: {
            provider: true,
            providerAccountId: true,
          },
        },
      },
    });

    if (!userData) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Don't return the password
    const { password, ...userWithoutPassword } = userData;

    return NextResponse.json(userWithoutPassword);
  } catch (error) {
    console.error("Error fetching user data:", error);
    return NextResponse.json(
      { error: "Failed to fetch user data" },
      { status: 500 }
    );
  }
}
