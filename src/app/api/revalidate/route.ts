import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";

export async function GET(request: NextRequest) {
  const secret = request.nextUrl.searchParams.get("secret");
  const path = request.nextUrl.searchParams.get("path");

  // Check if the secret is valid
  if (secret !== process.env.REVALIDATION_SECRET) {
    return NextResponse.json(
      { revalidated: false, message: "Invalid secret" },
      { status: 401 }
    );
  }

  // Check if a path is provided
  if (!path) {
    return NextResponse.json(
      { revalidated: false, message: "No path provided" },
      { status: 400 }
    );
  }

  try {
    // Revalidate the provided path
    revalidatePath(path);

    return NextResponse.json(
      { revalidated: true, message: `Path ${path} revalidated` },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error revalidating path:", error);
    return NextResponse.json(
      { revalidated: false, message: "Error revalidating path" },
      { status: 500 }
    );
  }
}
