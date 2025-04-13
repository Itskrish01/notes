import { getCurrentUser } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { hash } from "bcryptjs";

export async function PATCH(request: Request) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const { name, password } = await request.json();

    const updateData: any = {};

    // Only update the fields that were provided
    if (name !== undefined) {
      updateData.name = name;
    }

    if (password !== undefined && password.length > 0) {
      // Validate password length
      if (password.length < 8) {
        return NextResponse.json(
          { error: "Password must be at least 8 characters" },
          { status: 400 }
        );
      }

      // Hash the new password
      updateData.password = await hash(password, 12);
    }

    // Update the user
    const updatedUser = await prisma.user.update({
      where: {
        id: user.id,
      },
      data: updateData,
    });

    // Don't return the password
    const { password: _, ...userWithoutPassword } = updatedUser;

    return NextResponse.json({
      user: userWithoutPassword,
      message: "User updated successfully",
    });
  } catch (error) {
    console.error("Error updating user:", error);
    return NextResponse.json(
      { error: "Failed to update user" },
      { status: 500 }
    );
  }
}
