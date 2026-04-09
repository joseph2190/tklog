import { NextRequest, NextResponse } from "next/server";
import { addTrackedUser, isUserTracked } from "@/lib/firestore";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { username, nickname, avatar, followers } = body;

    if (!username || !username.trim()) {
      return NextResponse.json(
        { error: "Username is required" },
        { status: 400 }
      );
    }

    const trimmedUsername = username.trim().toLowerCase();

    // Check if already tracked
    const alreadyTracked = await isUserTracked(trimmedUsername);
    if (alreadyTracked) {
      return NextResponse.json({
        success: true,
        message: `${username} is already being tracked`,
        alreadyTracked: true,
      });
    }

    // Add to Firestore
    const trackedUser = await addTrackedUser({
      username: trimmedUsername,
      nickname: nickname || username,
      avatar: avatar || "",
      followers: followers || 0,
    });

    return NextResponse.json({
      success: true,
      message: `Now tracking @${username}! The monitor will connect when they go live.`,
      trackedUser,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to track user";
    console.error("Track user error:", error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
