/**
 * Format a number into a human-readable string.
 * Examples: 93600000 → "93.6M", 1423 → "1,423", 999 → "999"
 */
export function formatNumber(num: number): string {
  if (num == null || isNaN(num)) return "0";

  // TikTok API returns negative numbers for values that exceed 2^31 - 1
  // due to signed 32-bit integer overflow. Convert to unsigned.
  if (num < 0) {
    num = num + 2 ** 32;
  }

  if (num >= 1_000_000_000) {
    const value = num / 1_000_000_000;
    return value % 1 === 0 ? `${value.toFixed(0)}B` : `${value.toFixed(1)}B`;
  }

  if (num >= 1_000_000) {
    const value = num / 1_000_000;
    return value % 1 === 0 ? `${value.toFixed(0)}M` : `${value.toFixed(1)}M`;
  }

  if (num >= 10_000) {
    const value = num / 1_000;
    return value % 1 === 0 ? `${value.toFixed(0)}K` : `${value.toFixed(1)}K`;
  }

  if (num >= 1_000) {
    return num.toLocaleString("en-US");
  }

  return num.toString();
}

/**
 * Format a Unix timestamp (seconds) into a readable date string.
 * Example: 1700000000 → "Nov 14, 2023"
 */
export function formatDate(timestamp: number): string {
  if (!timestamp || isNaN(timestamp)) return "Unknown";

  const ms = timestamp * 1000;
  const date = new Date(ms);

  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

/**
 * Format a Unix timestamp into a relative time string.
 * Example: "2 days ago", "3 months ago"
 */
export function formatRelativeDate(timestamp: number): string {
  if (!timestamp || isNaN(timestamp)) return "Unknown";

  const ms = timestamp * 1000;
  const now = Date.now();
  const diff = now - ms;

  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  const months = Math.floor(days / 30);
  const years = Math.floor(days / 365);

  if (years > 0) return `${years}y ago`;
  if (months > 0) return `${months}mo ago`;
  if (days > 0) return `${days}d ago`;
  if (hours > 0) return `${hours}h ago`;
  if (minutes > 0) return `${minutes}m ago`;
  return "Just now";
}

/**
 * TikTok Gift Economy Constants
 * - Viewers buy coins: ~65 coins = $1.00 USD
 * - Creators receive diamonds (1 coin sent = 1 diamond received)
 * - Creator payout: ~200 diamonds = $1.00 USD (half the purchase price)
 */
export const COINS_PER_DOLLAR = 65;          // Cost to buy 65 coins
export const DIAMONDS_PER_DOLLAR = 200;      // Creator earns $1 per 200 diamonds
export const CREATOR_RATE = 1 / DIAMONDS_PER_DOLLAR; // $0.005 per diamond/coin
export const BUYER_RATE = 1 / COINS_PER_DOLLAR;      // $0.0154 per coin

/**
 * Convert coins/diamonds to estimated creator earnings in USD
 */
export function coinsToUSD(coins: number): number {
  return coins * CREATOR_RATE;
}

/**
 * Convert coins/diamonds to estimated buyer cost in USD
 */
export function coinsToBuyerUSD(coins: number): number {
  return coins * BUYER_RATE;
}

/**
 * Format a number as USD currency
 * Examples: 5.5 → "$5.50", 1234 → "$1,234.00"
 */
export function formatUSD(amount: number): string {
  if (amount == null || isNaN(amount)) return "$0.00";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

/**
 * Format coins as compact string with USD equivalent
 * Example: "34,999 coins (~$175.00)"
 */
export function formatCoinsWithUSD(coins: number): string {
  if (!coins || isNaN(coins)) return "0 coins";
  const formatted = coins.toLocaleString("en-US");
  const usd = coinsToUSD(coins);
  const usdStr = usd >= 1 ? formatUSD(usd) : `¢${Math.round(usd * 100)}`;
  return `${formatted} coins (~${usdStr})`;
}
