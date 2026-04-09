/**
 * TikTok API helpers.
 * User data is fetched via our server-side API route to avoid CORS issues.
 * Country detection uses a free IP geolocation service.
 */

// ── Types ──────────────────────────────────────────────────────────

export interface TikTokUserInfo {
  id: string;
  uniqueId: string;
  nickname: string;
  avatarLarger?: string;
  avatarMedium?: string;
  avatarThumb?: string;
  signature: string;
  verified: boolean;
  privateAccount: boolean;
  region?: string;
  bioLink?: { link?: string }[];
  openFavorite?: boolean;
  secUid?: string;
  createTime?: number;
  uniqueIdModifyTime?: number;
  isEmbedBanned?: boolean | null;
  regionLogo?: string | null;
}

export interface TikTokUserStats {
  followerCount: number;
  followingCount: number;
  heartCount: number;
  videoCount: number;
  diggCount?: number;
}

export interface TikTokVideo {
  id: string;
  desc: string;
  createTime: number;
  video?: {
    cover?: string;
    originCover?: string;
    shareCount: number;
    commentCount: number;
    playCount: number;
    diggCount: number;
  };
  music?: {
    title: string;
    authorName?: string;
  };
  author?: {
    uniqueId: string;
    nickname: string;
    avatarThumb?: string;
  };
  stats?: {
    diggCount: number;
    shareCount: number;
    commentCount: number;
    playCount: number;
  };
}

export interface TikTokLiveData {
  status: number;
  roomId?: string;
  title?: string;
  coverUrl?: string;
  streamId?: string;
  viewerCount?: number;
}

export interface UserSearchResult {
  userInfo: TikTokUserInfo;
  stats: TikTokUserStats;
  posts: TikTokVideo[];
  live: TikTokLiveData | null;
}

// ── API Functions (call our own server-side route) ─────────────────

export async function fetchFullUser(username: string): Promise<UserSearchResult> {
  const res = await fetch(`/api/tiktok/user/${encodeURIComponent(username)}`);

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    const message =
      errorData?.error ||
      `Request failed (${res.status}). Please try again.`;
    throw new Error(message);
  }

  const data = await res.json();

  // Map the raw posts from the API
  const rawPosts: unknown[] = data.posts || [];
  const posts: TikTokVideo[] = rawPosts.map((item: Record<string, unknown>) => ({
    id: (item.id as string) || (item.videoId as string) || "",
    desc: (item.desc as string) || (item.title as string) || "",
    createTime: (item.createTime as number) || (item.create_time as number) || 0,
    video: {
      cover:
        ((item.video as Record<string, unknown>)?.cover as string) ||
        (item.cover as string) ||
        (item.originCover as string) ||
        "",
      originCover:
        ((item.video as Record<string, unknown>)?.originCover as string) ||
        (item.originCover as string) ||
        "",
      shareCount:
        ((item.video as Record<string, unknown>)?.shareCount as number) ||
        (item.shareCount as number) ||
        ((item.stats as Record<string, unknown>)?.shareCount as number) ||
        0,
      commentCount:
        ((item.video as Record<string, unknown>)?.commentCount as number) ||
        (item.commentCount as number) ||
        ((item.stats as Record<string, unknown>)?.commentCount as number) ||
        0,
      playCount:
        ((item.video as Record<string, unknown>)?.playCount as number) ||
        (item.playCount as number) ||
        ((item.stats as Record<string, unknown>)?.playCount as number) ||
        0,
      diggCount:
        ((item.video as Record<string, unknown>)?.diggCount as number) ||
        (item.diggCount as number) ||
        ((item.stats as Record<string, unknown>)?.diggCount as number) ||
        0,
    },
    music:
      item.music
        ? {
            title:
              ((item.music as Record<string, unknown>)?.title as string) ||
              ((item.music as Record<string, unknown>)?.musicName as string) ||
              "",
            authorName:
              ((item.music as Record<string, unknown>)?.authorName as string) ||
              ((item.music as Record<string, unknown>)?.author as string) ||
              "",
          }
        : undefined,
    author: item.author
      ? {
          uniqueId:
            ((item.author as Record<string, unknown>)?.uniqueId as string) ||
            ((item.author as Record<string, unknown>)?.id as string) ||
            "",
          nickname:
            ((item.author as Record<string, unknown>)?.nickname as string) ||
            ((item.author as Record<string, unknown>)?.nickName as string) ||
            "",
          avatarThumb:
            ((item.author as Record<string, unknown>)?.avatarThumb as string) ||
            "",
        }
      : undefined,
    stats: item.stats
      ? {
          diggCount: ((item.stats as Record<string, unknown>)?.diggCount as number) || 0,
          shareCount: ((item.stats as Record<string, unknown>)?.shareCount as number) || 0,
          commentCount: ((item.stats as Record<string, unknown>)?.commentCount as number) || 0,
          playCount: ((item.stats as Record<string, unknown>)?.playCount as number) || 0,
        }
      : undefined,
  }));

  return {
    userInfo: data.userInfo || {},
    stats: data.stats || {},
    posts,
    live: data.live || null,
  };
}

// ── Country Detection ──────────────────────────────────────────────

export interface GeoInfo {
  ip: string;
  city: string;
  region: string;
  country_name: string;
  country_code: string;
  country_code_iso3: string;
  country_capital: string;
  country_tld: string;
  latitude: number;
  longitude: number;
  timezone: string;
  org: string;
}

export async function fetchVisitorCountry(): Promise<GeoInfo | null> {
  try {
    const res = await fetch("https://ipapi.co/json/", {
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

export function countryCodeToFlag(code: string): string {
  if (!code || code.length !== 2) return "🌍";
  const offset = 0x1f1e6;
  const a = code.toUpperCase().charCodeAt(0);
  const b = code.toUpperCase().charCodeAt(1);
  return String.fromCodePoint(a + offset, b + offset);
}
