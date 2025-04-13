import { getCurrentUser } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { getSession } from "next-auth/react";

export async function DELETE() {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    // Delete all user data in this order (due to cascading constraints)
    // Prisma adapter handles cascade deletion for accounts, sessions, etc.
    // But we'll explicitly delete everything to be sure

    // Delete the user (this will cascade delete all related data due to the Prisma schema)
    await prisma.user.delete({
      where: {
        id: user.id,
      },
    });

    return NextResponse.json({
      message: "Account deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting user account:", error);
    return NextResponse.json(
      { error: "Failed to delete user account" },
      { status: 500 }
    );
  }
}
