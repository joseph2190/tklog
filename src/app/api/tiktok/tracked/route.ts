import { NextResponse } from "next/server";
import { getTrackedUsers } from "@/lib/firestore";

export async function GET() {
  try {
    const users = await getTrackedUsers();
    return NextResponse.json({ users });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to fetch tracked users";
    console.error("Get tracked users error:", error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
