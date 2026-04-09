import { NextRequest, NextResponse } from "next/server";
import { removeTrackedUser, isUserTracked } from "@/lib/firestore";

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ username: string }> }
) {
  try {
    const { username } = await params;
    const trimmedUsername = username.trim().toLowerCase();

    const exists = await isUserTracked(trimmedUsername);
    if (!exists) {
      return NextResponse.json({
        success: true,
        message: `${username} is not being tracked`,
      });
    }

    await removeTrackedUser(trimmedUsername);

    return NextResponse.json({
      success: true,
      message: `Stopped tracking @${username}`,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to untrack user";
    console.error("Untrack error:", error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ username: string }> }
) {
  try {
    const { username } = await params;
    const trimmedUsername = username.trim().toLowerCase();

    const tracked = await isUserTracked(trimmedUsername);

    return NextResponse.json({ tracked });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to check tracking status";
    console.error("Check tracking error:", error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
