import { NextRequest, NextResponse } from "next/server";

const RAPIDAPI_BASE = "https://tiktok-api23.p.rapidapi.com";
const RAPIDAPI_KEY = process.env.RAPIDAPI_KEY || "12d12ff1a0msh5a1ed74149cc44ep1ce9d1jsn30696fc8da76";
const KRAAZOR_PROFILE_URL = "https://kraazor.com/api/get-tiktok-profile";
const KRAAZOR_BEARER_TOKEN = process.env.KRAAZOR_BEARER_TOKEN || "";

// In-memory cache to avoid hitting rate limits
const userCache = new Map<string, { data: unknown; timestamp: number }>();
const CACHE_TTL = 3 * 60 * 1000; // 3 minutes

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

    const trimmedUsername = username.trim().replace(/^@/, "").toLowerCase();

    // Check cache first
    const cached = userCache.get(trimmedUsername);
    if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
      return NextResponse.json(cached.data);
    }

    // ── Step 1: Fetch user profile from Kraazor (reliable, no rate limits) ──
    let kraazorUser: Record<string, unknown> | null = null;
    let kraazorStats: Record<string, unknown> | null = null;

    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 10000);

      const kraazorRes = await fetch(KRAAZOR_PROFILE_URL, {
        method: "POST",
        headers: {
          authorization: `Bearer ${KRAAZOR_BEARER_TOKEN}`,
          "content-type": "application/json",
          "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
        },
        body: JSON.stringify({ username: trimmedUsername }),
        signal: controller.signal,
        cache: "no-store",
      });

      clearTimeout(timeout);

      if (kraazorRes.ok) {
        const kraazorData = await kraazorRes.json();
        if (kraazorData?.status === "success" && kraazorData?.profile?.user) {
          kraazorUser = kraazorData.profile.user as Record<string, unknown>;
          // Stats are keyed by username
          const statsKey = Object.keys(kraazorData.profile.stats || {})[0];
          if (statsKey) {
            kraazorStats = kraazorData.profile.stats[statsKey] as Record<string, unknown>;
          }
        }
      }
    } catch (err) {
      console.error("Kraazor profile fetch failed:", err);
    }

    // If Kraazor failed, try RapidAPI as fallback
    let rapidapiUser: Record<string, unknown> | null = null;
    let rapidapiStats: Record<string, unknown> | null = null;

    if (!kraazorUser) {
      try {
        const rapidHeaders = {
          "x-rapidapi-host": "tiktok-api23.p.rapidapi.com",
          "x-rapidapi-key": RAPIDAPI_KEY,
          "Content-Type": "application/json",
        };

        const userInfoRes = await fetch(
          `${RAPIDAPI_BASE}/api/user/info?uniqueId=${encodeURIComponent(trimmedUsername)}`,
          { headers: rapidHeaders, method: "GET", signal: AbortSignal.timeout(15000) }
        );

        if (userInfoRes.ok) {
          const userInfoData = await userInfoRes.json();
          const user = userInfoData?.userInfo?.user;
          if (user) {
            rapidapiUser = user;
            rapidapiStats = userInfoData?.userInfo?.stats || {};
          }
        } else if (userInfoRes.status === 429) {
          // If cached data exists, return it
          if (cached) {
            return NextResponse.json(cached.data);
          }
          return NextResponse.json(
            { error: "Too many requests. Please wait a minute and try again." },
            { status: 429 }
          );
        }
      } catch (err) {
        console.error("RapidAPI fallback failed:", err);
      }
    }

    // Use whichever source worked
    const user = kraazorUser || rapidapiUser;
    const stats = kraazorStats || rapidapiStats || {};

    if (!user) {
      return NextResponse.json(
        { error: "User not found. Please check the username and try again." },
        { status: 404 }
      );
    }

    // ── Step 2: Fetch posts (best-effort, via RapidAPI) ──
    let posts: unknown[] = [];
    const secUid = (user.secUid as string) || "";
    const isPrivate = user.privateAccount as boolean;

    if (secUid && !isPrivate) {
      try {
        const rapidHeaders = {
          "x-rapidapi-host": "tiktok-api23.p.rapidapi.com",
          "x-rapidapi-key": RAPIDAPI_KEY,
          "Content-Type": "application/json",
        };

        const postsRes = await fetch(
          `${RAPIDAPI_BASE}/api/user/posts?secUid=${encodeURIComponent(secUid)}&count=12`,
          { headers: rapidHeaders, method: "GET", signal: AbortSignal.timeout(15000) }
        );

        if (postsRes.ok) {
          const postsData = await postsRes.json();
          const itemList = postsData?.data?.itemList || postsData?.itemList || [];
          if (Array.isArray(itemList)) {
            posts = itemList;
          }
        }
        // If posts fail (429 etc.), we just continue without them — not critical
      } catch (err) {
        console.error("Failed to fetch posts (non-critical):", err);
      }
    }

    // ── Step 3: Build result ──
    const result = {
      userInfo: {
        id: user.id || "",
        uniqueId: user.uniqueId || trimmedUsername,
        nickname: user.nickname || user.nickName || "Unknown",
        avatarLarger: user.avatarLarger || user.avatarMedium || user.avatarThumb || "",
        avatarMedium: user.avatarMedium || user.avatarThumb || "",
        avatarThumb: user.avatarThumb || "",
        signature: user.signature || "",
        verified: user.verified || false,
        privateAccount: user.privateAccount || false,
        region: user.region || "",
        bioLink: user.bioLink || [],
        openFavorite: user.openFavorite || false,
        secUid: user.secUid || "",
        createTime: user.createTime || 0,
        uniqueIdModifyTime: user.uniqueIdModifyTime || 0,
        // Kraazor-specific fields
        isEmbedBanned: user.isEmbedBanned ?? null,
        regionLogo: user.regionLogo || null,
      },
      stats: {
        followerCount: Number(stats.followerCount || stats.fansCount || 0),
        followingCount: Number(stats.followingCount || stats.following || 0),
        heartCount: Number(stats.heartCount || stats.heart || 0),
        videoCount: Number(stats.videoCount || stats.video || 0),
        diggCount: Number(stats.diggCount || stats.digg || 0),
      },
      posts,
      live: null,
    };

    // Cache the result
    userCache.set(trimmedUsername, { data: result, timestamp: Date.now() });

    return NextResponse.json(result);
  } catch (error) {
    console.error("Server error:", error);
    return NextResponse.json(
      { error: "An unexpected error occurred. Please try again." },
      { status: 500 }
    );
  }
}
