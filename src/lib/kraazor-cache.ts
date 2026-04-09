// In-memory cache for kraazor earnings (survives within a single server process)
const earningsCache = new Map<string, { data: unknown; timestamp: number }>();
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

export function getCachedEarnings(username: string): unknown | null {
  const cached = earningsCache.get(username);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    return cached.data;
  }
  earningsCache.delete(username);
  return null;
}

export function setCachedEarnings(username: string, data: unknown): void {
  earningsCache.set(username, { data, timestamp: Date.now() });
}
