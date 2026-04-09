export interface TikTokGift {
  id: number;
  name: string;
  coinCost: number;
  emoji: string;
  category?: string;
}

export type PriceTier = 'free' | 'budget' | 'mid' | 'premium' | 'luxury' | 'ultra';

export function getPriceTier(cost: number): PriceTier {
  if (cost <= 9) return 'free';
  if (cost <= 99) return 'budget';
  if (cost <= 499) return 'mid';
  if (cost <= 1999) return 'premium';
  if (cost <= 9999) return 'luxury';
  return 'ultra';
}

export const PRICE_TIERS: { key: PriceTier; label: string; range: string; color: string }[] = [
  { key: 'free', label: 'Free', range: '1-9', color: 'border-gray-500' },
  { key: 'budget', label: 'Cheap', range: '10-99', color: 'border-emerald-500' },
  { key: 'mid', label: 'Mid', range: '100-499', color: 'border-blue-500' },
  { key: 'premium', label: 'Premium', range: '500-1999', color: 'border-purple-500' },
  { key: 'luxury', label: 'Luxury', range: '2000-9999', color: 'border-amber-500' },
  { key: 'ultra', label: 'Ultra', range: '10000+', color: 'border-cyan-400' },
];

export const gifts: TikTokGift[] = [
  // Free / Cheap (1-9 coins)
  { id: 1, name: 'Rose', coinCost: 1, emoji: '🌹', category: 'free' },
  { id: 2, name: 'Heart', coinCost: 1, emoji: '❤️', category: 'free' },
  { id: 3, name: 'GG', coinCost: 1, emoji: '✌️', category: 'free' },
  { id: 4, name: 'Finger Heart', coinCost: 5, emoji: '🤞', category: 'free' },
  { id: 5, name: 'Smile', coinCost: 1, emoji: '😊', category: 'free' },
  { id: 6, name: 'Thumbs Up', coinCost: 1, emoji: '👍', category: 'free' },
  { id: 7, name: 'Clap', coinCost: 1, emoji: '👏', category: 'free' },
  { id: 8, name: 'Perfume Bottle', coinCost: 5, emoji: '🧴', category: 'free' },
  { id: 9, name: 'Confetti', coinCost: 1, emoji: '🎊', category: 'free' },
  { id: 10, name: 'Sunflower', coinCost: 5, emoji: '🌻', category: 'free' },

  // Budget (10-99 coins)
  { id: 11, name: 'Perfume', coinCost: 20, emoji: '💄', category: 'budget' },
  { id: 12, name: 'Sushi Set', coinCost: 20, emoji: '🍣', category: 'budget' },
  { id: 13, name: 'Doughnut', coinCost: 30, emoji: '🍩', category: 'budget' },
  { id: 14, name: 'Ice Cream', coinCost: 29, emoji: '🍦', category: 'budget' },
  { id: 15, name: 'Coffee Cup', coinCost: 25, emoji: '☕', category: 'budget' },
  { id: 16, name: 'Butterfly', coinCost: 88, emoji: '🦋', category: 'budget' },
  { id: 17, name: 'Paper Crane', coinCost: 99, emoji: '🕊️', category: 'budget' },
  { id: 18, name: 'Little Crown', coinCost: 99, emoji: '👑', category: 'budget' },
  { id: 19, name: 'Taco', coinCost: 19, emoji: '🌮', category: 'budget' },
  { id: 20, name: 'Cake', coinCost: 39, emoji: '🎂', category: 'budget' },
  { id: 21, name: 'Pizza', coinCost: 35, emoji: '🍕', category: 'budget' },
  { id: 22, name: 'Fireworks', coinCost: 69, emoji: '🎆', category: 'budget' },

  // Mid-range (100-499 coins)
  { id: 23, name: 'Game Controller', coinCost: 100, emoji: '🎮', category: 'mid' },
  { id: 24, name: 'Super GG', coinCost: 100, emoji: '🤟', category: 'mid' },
  { id: 25, name: 'Mishka Bear', coinCost: 100, emoji: '🧸', category: 'mid' },
  { id: 26, name: 'Tsar', coinCost: 100, emoji: '🏰', category: 'mid' },
  { id: 27, name: 'Sunglasses', coinCost: 199, emoji: '🕶️', category: 'mid' },
  { id: 28, name: 'Hearts', coinCost: 199, emoji: '💕', category: 'mid' },
  { id: 29, name: 'Love You', coinCost: 199, emoji: '🥰', category: 'mid' },
  { id: 30, name: 'Gold Medal', coinCost: 200, emoji: '🏅', category: 'mid' },
  { id: 31, name: 'Magic Genie', coinCost: 200, emoji: '🧞', category: 'mid' },
  { id: 32, name: 'Rose Bear', coinCost: 214, emoji: '🧸', category: 'mid' },
  { id: 33, name: 'Ice Cream Mic', coinCost: 249, emoji: '🎤', category: 'mid' },
  { id: 34, name: 'Cheer Mic', coinCost: 249, emoji: '🎙️', category: 'mid' },
  { id: 35, name: 'LIVE Ranking Crown', coinCost: 299, emoji: '👑', category: 'mid' },
  { id: 36, name: 'Boxing Gloves', coinCost: 299, emoji: '🥊', category: 'mid' },
  { id: 37, name: 'Corgi', coinCost: 299, emoji: '🐕', category: 'mid' },
  { id: 38, name: 'Disco Ball', coinCost: 199, emoji: '🪩', category: 'mid' },
  { id: 39, name: 'DJ Deck', coinCost: 350, emoji: '🎧', category: 'mid' },
  { id: 40, name: 'Neon Ring', coinCost: 399, emoji: '💍', category: 'mid' },

  // Premium (500-1999 coins)
  { id: 41, name: 'Lion', coinCost: 500, emoji: '🦁', category: 'premium' },
  { id: 42, name: 'Planet', coinCost: 500, emoji: '🪐', category: 'premium' },
  { id: 43, name: 'Love You 999', coinCost: 999, emoji: '💖', category: 'premium' },
  { id: 44, name: 'Galaxy', coinCost: 999, emoji: '🌌', category: 'premium' },
  { id: 45, name: 'Dragon', coinCost: 888, emoji: '🐉', category: 'premium' },
  { id: 46, name: 'Unicorn', coinCost: 799, emoji: '🦄', category: 'premium' },
  { id: 47, name: 'Car', coinCost: 1888, emoji: '🚗', category: 'premium' },
  { id: 48, name: 'Drama Queen', coinCost: 5000, emoji: '🎭', category: 'premium' },
  { id: 49, name: 'Treasure Chest', coinCost: 1599, emoji: '📦', category: 'premium' },
  { id: 50, name: 'Rainbow Cloud', coinCost: 1299, emoji: '🌈', category: 'premium' },

  // Luxury (2000-9999 coins)
  { id: 51, name: 'Rocket', coinCost: 20000, emoji: '🚀', category: 'luxury' },
  { id: 52, name: 'Yacht', coinCost: 9888, emoji: '🛥️', category: 'luxury' },
  { id: 53, name: 'Plane', coinCost: 8888, emoji: '✈️', category: 'luxury' },
  { id: 54, name: 'Private Jet', coinCost: 7500, emoji: '🛫', category: 'luxury' },
  { id: 55, name: 'Sports Car', coinCost: 5888, emoji: '🏎️', category: 'luxury' },
  { id: 56, name: 'Diamond Ring', coinCost: 3999, emoji: '💎', category: 'luxury' },

  // Ultra (10000+ coins)
  { id: 57, name: 'TikTok Universe', coinCost: 34999, emoji: '🌍', category: 'ultra' },
  { id: 58, name: 'Castle', coinCost: 28888, emoji: '🏰', category: 'ultra' },
  { id: 59, name: 'Rocket', coinCost: 20000, emoji: '🚀', category: 'ultra' },
  { id: 60, name: 'Space Shuttle', coinCost: 15000, emoji: '🛸', category: 'ultra' },
  { id: 61, name: 'Train', coinCost: 12000, emoji: '🚂', category: 'ultra' },
  { id: 62, name: 'Submarine', coinCost: 11000, emoji: '🛳️', category: 'ultra' },
];

export const TIER_BORDER_COLORS: Record<PriceTier, string> = {
  free: 'border-gray-600/60',
  budget: 'border-emerald-500/50',
  mid: 'border-blue-500/50',
  premium: 'border-purple-500/50',
  luxury: 'border-amber-500/50',
  ultra: 'border-cyan-400/60',
};

export const TIER_BG_COLORS: Record<PriceTier, string> = {
  free: 'bg-gray-800/30',
  budget: 'bg-emerald-500/5',
  mid: 'bg-blue-500/5',
  premium: 'bg-purple-500/5',
  luxury: 'bg-amber-500/5',
  ultra: 'bg-cyan-500/5',
};

export const TIER_TEXT_COLORS: Record<PriceTier, string> = {
  free: 'text-gray-400',
  budget: 'text-emerald-400',
  mid: 'text-blue-400',
  premium: 'text-purple-400',
  luxury: 'text-amber-400',
  ultra: 'text-cyan-400',
};
