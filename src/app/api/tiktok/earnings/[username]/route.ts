import { NextRequest, NextResponse } from "next/server";
import { getUserEarnings, isUserTracked } from "@/lib/firestore";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ username: string }> }
) {
  try {
    const { username } = await params;

    if (!username || username.trim().length === 0) {
      return NextResponse.json(
        { error: "Username is required" },
        { status: 400 }
      );
    }

    const trimmedUsername = username.trim().toLowerCase();

    // Check if user is being tracked
    const tracked = await isUserTracked(trimmedUsername);

    if (!tracked) {
      return NextResponse.json({
        tracked: false,
        earnings: null,
        message: "This user is not being tracked. Click 'Track User' to start monitoring their live gifts.",
      });
    }

    // Get real earnings from Firestore
    const daysParam = request.nextUrl.searchParams.get("days");
    const days = daysParam ? parseInt(daysParam) : 7;

    const earnings = await getUserEarnings(trimmedUsername, days);

    return NextResponse.json({
      tracked: true,
      earnings,
    });
  } catch (error: unknown) {
    console.error("Earnings fetch error:", error);

    // Check if it's a Firebase config error
    const message = error instanceof Error ? error.message : "Failed to fetch earnings";

    if (
      message.includes("credential") ||
      message.includes("PERMISSION_DENIED") ||
      message.includes("service_account") ||
      message.includes("default credentials")
    ) {
      return NextResponse.json(
        {
          tracked: false,
          earnings: null,
          firebaseError: true,
          message:
            "Firebase is not configured yet. Please add your Firebase service account credentials to src/lib/firebase.ts",
        },
        { status: 503 }
      );
    }

    return NextResponse.json({ error: message }, { status: 500 });
  }
}
