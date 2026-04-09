/**
 * Firestore service layer for TikTok gift tracking.
 * Uses lazy Firebase initialization — returns clear errors when not configured.
 */

import { getDb, isFirebaseReady } from './firebase';

// ── Types ──────────────────────────────────────────────────────────

export interface TrackedUser {
  id: string;
  username: string;
  nickname: string;
  avatar: string;
  followers: number;
  addedAt: Date;
  lastLiveAt?: Date;
  totalGifts: number;
  status: 'monitoring' | 'stopped' | 'error';
}

export interface GiftEvent {
  id: string;
  username: string;
  streamId: string;
  giftId: string;
  giftName: string;
  giftType: number;
  diamondCount: number;
  repeatCount: number;
  totalDiamonds: number;
  senderUniqueId: string;
  senderNickname: string;
  timestamp: Date;
  usdValue: number;
}

export interface UserEarnings {
  username: string;
  nickname: string;
  avatar: string;
  totalDiamonds: number;
  totalUSD: number;
  totalGifts: number;
  daysActive: number;
  dailyBreakdown: {
    date: string;
    diamonds: number;
    usd: number;
    giftCount: number;
  }[];
  recentGifts: GiftEvent[];
  topGifters: {
    nickname: string;
    uniqueId: string;
    totalDiamonds: number;
    totalUSD: number;
    giftCount: number;
  }[];
}

// ── Constants ──────────────────────────────────────────────────────

const DIAMONDS_PER_USD = 200;

// ── Helper: require Firebase ───────────────────────────────────────

function requireDb() {
  const db = getDb();
  if (!db) {
    const { error } = isFirebaseReady();
    throw new Error(error || 'Firebase is not configured. Set FIREBASE_SERVICE_ACCOUNT in .env.local');
  }
  return db;
}

// ── Tracked Users CRUD ─────────────────────────────────────────────

export async function addTrackedUser(user: {
  username: string;
  nickname: string;
  avatar: string;
  followers: number;
}): Promise<TrackedUser> {
  const db = requireDb();
  const { collection, addDoc, Timestamp } = await import('firebase-admin/firestore');

  const docRef = await addDoc(collection(db, 'trackedUsers'), {
    username: user.username.toLowerCase(),
    nickname: user.nickname,
    avatar: user.avatar,
    followers: user.followers,
    addedAt: Timestamp.now(),
    lastLiveAt: null,
    totalGifts: 0,
    status: 'monitoring',
  });

  return {
    id: docRef.id,
    username: user.username.toLowerCase(),
    nickname: user.nickname,
    avatar: user.avatar,
    followers: user.followers,
    addedAt: new Date(),
    totalGifts: 0,
    status: 'monitoring',
  };
}

export async function removeTrackedUser(username: string): Promise<boolean> {
  const db = requireDb();
  const { collection, query, where, getDocs, deleteDoc } = await import('firebase-admin/firestore');

  const q = query(collection(db, 'trackedUsers'), where('username', '==', username.toLowerCase()));
  const snapshot = await getDocs(q);
  for (const docSnap of snapshot.docs) {
    await deleteDoc(docSnap.ref);
  }
  return snapshot.size > 0;
}

export async function getTrackedUsers(): Promise<TrackedUser[]> {
  const db = requireDb();
  const { collection, query, orderBy, getDocs } = await import('firebase-admin/firestore');

  const snapshot = await getDocs(query(collection(db, 'trackedUsers'), orderBy('addedAt', 'desc')));
  return snapshot.docs.map((d) => {
    const data = d.data();
    return {
      id: d.id,
      username: data.username || '',
      nickname: data.nickname || '',
      avatar: data.avatar || '',
      followers: data.followers || 0,
      addedAt: data.addedAt?.toDate?.() || new Date(),
      lastLiveAt: data.lastLiveAt?.toDate?.() || undefined,
      totalGifts: data.totalGifts || 0,
      status: data.status || 'monitoring',
    };
  });
}

export async function isUserTracked(username: string): Promise<boolean> {
  const db = getDb();
  if (!db) return false;

  const { collection, query, where, getDocs } = await import('firebase-admin/firestore');
  const q = query(collection(db, 'trackedUsers'), where('username', '==', username.toLowerCase()));
  const snapshot = await getDocs(q);
  return !snapshot.empty;
}

export async function getTrackedUser(username: string): Promise<TrackedUser | null> {
  const db = getDb();
  if (!db) return null;

  const { collection, query, where, getDocs, limit } = await import('firebase-admin/firestore');
  const q = query(collection(db, 'trackedUsers'), where('username', '==', username.toLowerCase()), limit(1));
  const snapshot = await getDocs(q);
  if (snapshot.empty) return null;
  const d = snapshot.docs[0];
  const data = d.data();
  return {
    id: d.id,
    username: data.username || '',
    nickname: data.nickname || '',
    avatar: data.avatar || '',
    followers: data.followers || 0,
    addedAt: data.addedAt?.toDate?.() || new Date(),
    lastLiveAt: data.lastLiveAt?.toDate?.() || undefined,
    totalGifts: data.totalGifts || 0,
    status: data.status || 'monitoring',
  };
}

// ── Gift Events ────────────────────────────────────────────────────

export async function addGiftEvent(event: {
  username: string;
  streamId: string;
  giftId: string;
  giftName: string;
  giftType: number;
  diamondCount: number;
  repeatCount: number;
  totalDiamonds: number;
  senderUniqueId: string;
  senderNickname: string;
}): Promise<GiftEvent> {
  const db = requireDb();
  const { collection, addDoc, Timestamp } = await import('firebase-admin/firestore');

  const totalDiamonds = event.totalDiamonds || (event.diamondCount * event.repeatCount);
  const usdValue = Math.round((totalDiamonds / DIAMONDS_PER_USD) * 100) / 100;

  const docRef = await addDoc(collection(db, 'giftEvents'), {
    username: event.username.toLowerCase(),
    streamId: event.streamId,
    giftId: event.giftId,
    giftName: event.giftName,
    giftType: event.giftType,
    diamondCount: event.diamondCount,
    repeatCount: event.repeatCount,
    totalDiamonds,
    senderUniqueId: event.senderUniqueId,
    senderNickname: event.senderNickname,
    timestamp: Timestamp.now(),
    usdValue,
  });

  return {
    id: docRef.id,
    username: event.username.toLowerCase(),
    streamId: event.streamId,
    giftId: event.giftId,
    giftName: event.giftName,
    giftType: event.giftType,
    diamondCount: event.diamondCount,
    repeatCount: event.repeatCount,
    totalDiamonds,
    senderUniqueId: event.senderUniqueId,
    senderNickname: event.senderNickname,
    timestamp: new Date(),
    usdValue,
  };
}

// ── Earnings Aggregation ───────────────────────────────────────────

export async function getUserEarnings(username: string, days: number = 7): Promise<UserEarnings | null> {
  const db = getDb();
  if (!db) return null;

  const tracked = await getTrackedUser(username);
  if (!tracked) return null;

  const { collection, query, where, orderBy, limit, getDocs, Timestamp } = await import('firebase-admin/firestore');

  const since = new Date();
  since.setDate(since.getDate() - days);

  const q = query(
    collection(db, 'giftEvents'),
    where('username', '==', username.toLowerCase()),
    where('timestamp', '>=', Timestamp.fromDate(since)),
    orderBy('timestamp', 'desc'),
    limit(10000)
  );

  const snapshot = await getDocs(q);

  const dailyMap = new Map<string, { diamonds: number; usd: number; giftCount: number }>();
  const gifterMap = new Map<string, { nickname: string; uniqueId: string; diamonds: number; usd: number; giftCount: number }>();
  let totalDiamonds = 0;
  let totalUSD = 0;
  const recentGifts: GiftEvent[] = [];

  snapshot.docs.forEach((d) => {
    const data = d.data();
    const ts = data.timestamp?.toDate?.() || new Date();
    const dateKey = ts.toISOString().split('T')[0];
    const diamonds = data.totalDiamonds || 0;
    const usd = data.usdValue || 0;

    totalDiamonds += diamonds;
    totalUSD += usd;

    const daily = dailyMap.get(dateKey) || { diamonds: 0, usd: 0, giftCount: 0 };
    daily.diamonds += diamonds;
    daily.usd += usd;
    daily.giftCount += 1;
    dailyMap.set(dateKey, daily);

    const senderKey = data.senderUniqueId || data.senderNickname;
    const gifter = gifterMap.get(senderKey) || {
      nickname: data.senderNickname || 'Unknown',
      uniqueId: data.senderUniqueId || '',
      diamonds: 0, usd: 0, giftCount: 0,
    };
    gifter.diamonds += diamonds;
    gifter.usd += usd;
    gifter.giftCount += 1;
    gifterMap.set(senderKey, gifter);

    if (recentGifts.length < 20) {
      recentGifts.push({
        id: d.id,
        username: data.username || '',
        streamId: data.streamId || '',
        giftId: data.giftId || '',
        giftName: data.giftName || '',
        giftType: data.giftType || 0,
        diamondCount: data.diamondCount || 0,
        repeatCount: data.repeatCount || 0,
        totalDiamonds: diamonds,
        senderUniqueId: data.senderUniqueId || '',
        senderNickname: data.senderNickname || '',
        timestamp: ts,
        usdValue: usd,
      });
    }
  });

  const dailyBreakdown = Array.from(dailyMap.entries())
    .map(([date, data]) => ({ date, ...data }))
    .sort((a, b) => a.date.localeCompare(b.date));

  const topGifters = Array.from(gifterMap.values())
    .sort((a, b) => b.diamonds - a.diamonds)
    .slice(0, 10);

  return {
    username: tracked.username,
    nickname: tracked.nickname,
    avatar: tracked.avatar,
    totalDiamonds,
    totalUSD: Math.round(totalUSD * 100) / 100,
    totalGifts: snapshot.size,
    daysActive: dailyMap.size,
    dailyBreakdown,
    recentGifts,
    topGifters,
  };
}
