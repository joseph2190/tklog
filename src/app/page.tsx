'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { useTheme } from 'next-themes';
import {
  Search,
  User,
  Heart,
  MessageCircle,
  Share2,
  Play,
  Eye,
  CheckCircle,
  ExternalLink,
  Music,
  Users,
  Video,
  Loader2,
  AlertCircle,
  ShieldAlert,
  Clapperboard,
  Gift,
  Radio,
  Coins,
  Filter,
  MapPin,
  TrendingUp,
  Sparkles,
  DollarSign,
  Calculator,
  Info,
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Repeat,
  Sun,
  Moon,
  ShieldCheck,
  ShieldX,
  Calendar,
  Clock,
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { formatNumber, formatRelativeDate, formatDate, formatUSD } from '@/lib/format';
import {
  fetchFullUser,
  countryCodeToFlag,
  type UserSearchResult,
} from '@/lib/tiktok-api';
import {
  gifts,
  getPriceTier,
  PRICE_TIERS,
  TIER_BORDER_COLORS,
  TIER_BG_COLORS,
  TIER_TEXT_COLORS,
  type PriceTier,
} from '@/data/gifts';

const COUNTRY_NAMES: Record<string, string> = {
  AF: 'Afghanistan', AL: 'Albania', DZ: 'Algeria', AS: 'American Samoa', AD: 'Andorra', AO: 'Angola', AI: 'Anguilla', AQ: 'Antarctica', AG: 'Antigua and Barbuda', AR: 'Argentina', AM: 'Armenia', AW: 'Aruba', AU: 'Australia', AT: 'Austria', AZ: 'Azerbaijan', BS: 'Bahamas', BH: 'Bahrain', BD: 'Bangladesh', BB: 'Barbados', BY: 'Belarus', BE: 'Belgium', BZ: 'Belize', BJ: 'Benin', BM: 'Bermuda', BT: 'Bhutan', BO: 'Bolivia', BA: 'Bosnia and Herzegovina', BW: 'Botswana', BR: 'Brazil', IO: 'British Indian Ocean Territory', VG: 'British Virgin Islands', BN: 'Brunei', BG: 'Bulgaria', BF: 'Burkina Faso', BI: 'Burundi', KH: 'Cambodia', CM: 'Cameroon', CA: 'Canada', CV: 'Cape Verde', KY: 'Cayman Islands', CF: 'Central African Republic', TD: 'Chad', CL: 'Chile', CN: 'China', CX: 'Christmas Island', CO: 'Colombia', KM: 'Comoros', CG: 'Congo', CD: 'DR Congo', CK: 'Cook Islands', CR: 'Costa Rica', CI: 'Ivory Coast', HR: 'Croatia', CU: 'Cuba', CY: 'Cyprus', CZ: 'Czech Republic', DK: 'Denmark', DJ: 'Djibouti', DM: 'Dominica', DO: 'Dominican Republic', EC: 'Ecuador', EG: 'Egypt', SV: 'El Salvador', GQ: 'Equatorial Guinea', ER: 'Eritrea', EE: 'Estonia', ET: 'Ethiopia', FK: 'Falkland Islands', FO: 'Faroe Islands', FJ: 'Fiji', FI: 'Finland', FR: 'France', GF: 'French Guiana', PF: 'French Polynesia', TF: 'French Southern Territories', GA: 'Gabon', GM: 'Gambia', GE: 'Georgia', DE: 'Germany', GH: 'Ghana', GI: 'Gibraltar', GR: 'Greece', GL: 'Greenland', GD: 'Grenada', GP: 'Guadeloupe', GU: 'Guam', GT: 'Guatemala', GG: 'Guernsey', GN: 'Guinea', GW: 'Guinea-Bissau', GY: 'Guyana', HT: 'Haiti', HM: 'Heard Island', HN: 'Honduras', HK: 'Hong Kong', HU: 'Hungary', IS: 'Iceland', IN: 'India', ID: 'Indonesia', IR: 'Iran', IQ: 'Iraq', IE: 'Ireland', IM: 'Isle of Man', IL: 'Israel', IT: 'Italy', CI: 'Ivory Coast', JM: 'Jamaica', JP: 'Japan', JE: 'Jersey', JO: 'Jordan', KZ: 'Kazakhstan', KE: 'Kenya', KI: 'Kiribati', KP: 'North Korea', KR: 'South Korea', KW: 'Kuwait', KG: 'Kyrgyzstan', LA: 'Laos', LV: 'Latvia', LB: 'Lebanon', LS: 'Lesotho', LR: 'Liberia', LY: 'Libya', LI: 'Liechtenstein', LT: 'Lithuania', LU: 'Luxembourg', MO: 'Macao', MK: 'North Macedonia', MG: 'Madagascar', MW: 'Malawi', MY: 'Malaysia', MV: 'Maldives', ML: 'Mali', MT: 'Malta', MH: 'Marshall Islands', MQ: 'Martinique', MR: 'Mauritania', MU: 'Mauritius', YT: 'Mayotte', MX: 'Mexico', FM: 'Micronesia', MD: 'Moldova', MC: 'Monaco', MN: 'Mongolia', ME: 'Montenegro', MS: 'Montserrat', MA: 'Morocco', MZ: 'Mozambique', MM: 'Myanmar', NA: 'Namibia', NR: 'Nauru', NP: 'Nepal', NL: 'Netherlands', NC: 'New Caledonia', NZ: 'New Zealand', NI: 'Nicaragua', NE: 'Niger', NG: 'Nigeria', NU: 'Niue', NF: 'Norfolk Island', MP: 'Northern Mariana Islands', NO: 'Norway', OM: 'Oman', PK: 'Pakistan', PW: 'Palau', PS: 'Palestine', PA: 'Panama', PG: 'Papua New Guinea', PY: 'Paraguay', PE: 'Peru', PH: 'Philippines', PN: 'Pitcairn', PL: 'Poland', PT: 'Portugal', PR: 'Puerto Rico', QA: 'Qatar', RE: 'Reunion', RO: 'Romania', RU: 'Russia', RW: 'Rwanda', BL: 'Saint Barthélemy', SH: 'Saint Helena', KN: 'Saint Kitts and Nevis', LC: 'Saint Lucia', MF: 'Saint Martin', PM: 'Saint Pierre and Miquelon', VC: 'Saint Vincent and the Grenadines', WS: 'Samoa', SM: 'San Marino', ST: 'Sao Tome and Principe', SA: 'Saudi Arabia', SN: 'Senegal', RS: 'Serbia', SC: 'Seychelles', SL: 'Sierra Leone', SG: 'Singapore', SX: 'Sint Maarten', SK: 'Slovakia', SI: 'Slovenia', SB: 'Solomon Islands', SO: 'Somalia', ZA: 'South Africa', GS: 'South Georgia', SS: 'South Sudan', ES: 'Spain', LK: 'Sri Lanka', SD: 'Sudan', SR: 'Suriname', SJ: 'Svalbard and Jan Mayen', SZ: 'Eswatini', SE: 'Sweden', CH: 'Switzerland', SY: 'Syria', TW: 'Taiwan', TJ: 'Tajikistan', TZ: 'Tanzania', TH: 'Thailand', TL: 'Timor-Leste', TG: 'Togo', TK: 'Tokelau', TO: 'Tonga', TT: 'Trinidad and Tobago', TN: 'Tunisia', TR: 'Turkey', TM: 'Turkmenistan', TC: 'Turks and Caicos Islands', TV: 'Tuvalu', UG: 'Uganda', UA: 'Ukraine', AE: 'UAE', GB: 'United Kingdom', US: 'United States', UM: 'US Minor Outlying Islands', UY: 'Uruguay', UZ: 'Uzbekistan', VU: 'Vanuatu', VA: 'Vatican City', VE: 'Venezuela', VN: 'Vietnam', VI: 'US Virgin Islands', WF: 'Wallis and Futuna', EH: 'Western Sahara', YE: 'Yemen', ZM: 'Zambia', ZW: 'Zimbabwe',
};

/* ────────────────────────────────────────────────────────────────────
   Types
   ──────────────────────────────────────────────────────────────────── */

interface KraazorDay {
  date: string;
  diamonds: string;
  earnings_usd: string;
}

interface KraazorData {
  status: string;
  frequency: string;
  today: { diamonds: string; earnings_usd: string } | null;
  history: KraazorDay[];
}

/* ────────────────────────────────────────────────────────────────────
   Helpers
   ──────────────────────────────────────────────────────────────────── */

function formatTimestamp(ts: number): string {
  if (!ts || ts <= 0) return 'Unknown';
  const d = new Date(ts * 1000);
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

function safeFloat(v: string | null | undefined, fallback = 0): number {
  if (!v) return fallback;
  const n = parseFloat(String(v).replace(/[$,]/g, ''));
  return Number.isFinite(n) ? n : fallback;
}

/* ────────────────────────────────────────────────────────────────────
   StatBox
   ──────────────────────────────────────────────────────────────────── */

const COLOR_MAP: Record<string, string> = {
  pink: 'text-pink-400',
  cyan: 'text-cyan-400',
  rose: 'text-rose-400',
  amber: 'text-amber-400',
  purple: 'text-purple-400',
};

function StatBox({ icon, label, value, color }: { icon: React.ReactNode; label: string; value: string; color: string }) {
  return (
    <div className="flex flex-col items-center gap-1 p-3 rounded-xl bg-gray-100 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700/40">
      <div className={`text-gray-400 dark:text-gray-500 ${COLOR_MAP[color] || ''}`}>{icon}</div>
      <span className="text-lg sm:text-xl font-bold">{value}</span>
      <span className="text-xs text-gray-400 dark:text-gray-500 uppercase tracking-wider">{label}</span>
    </div>
  );
}

function ProfileField({ label, value, highlight }: { label: string; value: string; highlight?: string }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <span className="text-gray-400 dark:text-gray-500 shrink-0">{label}</span>
      <span className={`text-gray-700 dark:text-gray-200 text-right truncate ${highlight ? (COLOR_MAP[highlight] || '') : ''}`}>
        {value}
      </span>
    </div>
  );
}

/* ────────────────────────────────────────────────────────────────────
   PostCard
   ──────────────────────────────────────────────────────────────────── */

function PostCard({ post }: { post: { id: string; desc: string; createTime: number; video?: { cover?: string; shareCount: number; commentCount: number; playCount: number; diggCount: number }; music?: { title: string }; stats?: { diggCount: number; shareCount: number; commentCount: number; playCount: number } } }) {
  const playCount = post.stats?.playCount || post.video?.playCount || 0;
  const diggCount = post.stats?.diggCount || post.video?.diggCount || 0;
  const commentCount = post.stats?.commentCount || post.video?.commentCount || 0;
  const shareCount = post.stats?.shareCount || post.video?.shareCount || 0;
  const coverUrl = post.video?.cover || '';

  return (
    <Card className="group bg-white dark:bg-gray-900/60 border-gray-200 dark:border-gray-800 overflow-hidden transition-all duration-300 hover:border-pink-500/30 hover:shadow-[0_0_30px_-5px_rgba(236,72,153,0.15)]">
      <div className="relative aspect-[9/12] overflow-hidden bg-gray-200 dark:bg-gray-800">
        {coverUrl ? (
          <img src={coverUrl} alt={post.desc || 'TikTok video'} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" loading="lazy" />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gray-200 dark:bg-gray-800">
            <Play className="h-10 w-10 text-gray-700" />
          </div>
        )}
        {playCount > 0 && (
          <div className="absolute bottom-2 left-2 flex items-center gap-1 rounded-md bg-black/60 backdrop-blur-sm px-2 py-1">
            <Eye className="h-3 w-3 text-white/90" />
            <span className="text-xs font-medium text-white/90">{formatNumber(playCount)}</span>
          </div>
        )}
        {post.createTime > 0 && (
          <div className="absolute top-2 right-2 rounded-md bg-black/60 backdrop-blur-sm px-2 py-1">
            <span className="text-xs text-white/80">{formatRelativeDate(post.createTime)}</span>
          </div>
        )}
      </div>
      <CardContent className="p-3.5 space-y-2.5">
        <p className="text-sm text-gray-700 dark:text-gray-200 line-clamp-2 leading-relaxed min-h-[2.5rem]">{post.desc || 'No description'}</p>
        {post.music?.title && (
          <div className="flex items-center gap-1.5 min-w-0">
            <Music className="h-3 w-3 shrink-0 text-gray-400 dark:text-gray-500" />
            <span className="text-xs text-gray-400 dark:text-gray-500 truncate">{post.music.title}</span>
          </div>
        )}
        <Separator className="bg-gray-200 dark:bg-gray-800" />
        <div className="flex items-center justify-between text-gray-500 dark:text-gray-400">
          <div className="flex items-center gap-1">
            <Heart className="h-3.5 w-3.5 text-pink-400/70" />
            <span className="text-xs font-medium">{formatNumber(diggCount)}</span>
          </div>
          <div className="flex items-center gap-1">
            <MessageCircle className="h-3.5 w-3.5 text-cyan-400/70" />
            <span className="text-xs font-medium">{formatNumber(commentCount)}</span>
          </div>
          <div className="flex items-center gap-1">
            <Share2 className="h-3.5 w-3.5 text-gray-400/70" />
            <span className="text-xs font-medium">{formatNumber(shareCount)}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

/* ────────────────────────────────────────────────────────────────────
   GiftValueCalculator
   ──────────────────────────────────────────────────────────────────── */

function GiftValueCalculator({ calcCoins, setCalcCoins }: { calcCoins: string; setCalcCoins: (v: string) => void }) {
  const numCoins = parseInt(calcCoins) || 0;
  const creatorEarnings = numCoins * (1 / 200);
  const viewerCost = numCoins * (1 / 65);

  const presets = [
    { label: '100', coins: 100 },
    { label: '1K', coins: 1000 },
    { label: '10K', coins: 10000 },
    { label: '100K', coins: 100000 },
    { label: '1M', coins: 1000000 },
    { label: '10M', coins: 10000000 },
  ];

  return (
    <Card className="bg-gradient-to-br from-pink-500/10 via-white dark:via-gray-900/80 to-cyan-500/10 border-pink-500/20 overflow-hidden">
      <div className="h-1 bg-gradient-to-r from-pink-500 via-amber-400 to-cyan-400" />
      <CardContent className="p-5 space-y-4">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-pink-500/20">
            <DollarSign className="h-4 w-4 text-pink-400" />
          </div>
          <h3 className="font-bold text-gray-800 dark:text-gray-100">Gift Value Calculator</h3>
          <Badge className="bg-amber-500/15 text-amber-400 border-amber-500/25 text-[10px] ml-auto">ESTIMATED</Badge>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="bg-gray-100 dark:bg-gray-800/60 rounded-lg p-3 border border-gray-200 dark:border-gray-700/40">
            <div className="flex items-center gap-1.5 mb-1.5">
              <Repeat className="h-3 w-3 text-gray-400 dark:text-gray-500" />
              <span className="text-[11px] text-gray-400 dark:text-gray-500 uppercase tracking-wider font-medium">Buy Rate</span>
            </div>
            <p className="text-lg font-bold text-gray-700 dark:text-gray-200">65 <span className="text-xs text-gray-500 dark:text-gray-400 font-normal">coins = $1.00</span></p>
            <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-0.5">What viewers pay</p>
          </div>
          <div className="bg-gray-100 dark:bg-gray-800/60 rounded-lg p-3 border border-gray-200 dark:border-gray-700/40">
            <div className="flex items-center gap-1.5 mb-1.5">
              <ArrowDown className="h-3 w-3 text-emerald-500" />
              <span className="text-[11px] text-gray-400 dark:text-gray-500 uppercase tracking-wider font-medium">Creator Payout</span>
            </div>
            <p className="text-lg font-bold text-emerald-400">200 <span className="text-xs text-gray-500 dark:text-gray-400 font-normal">diamonds = $1.00</span></p>
            <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-0.5">What creators earn</p>
          </div>
          <div className="bg-gray-100 dark:bg-gray-800/60 rounded-lg p-3 border border-gray-200 dark:border-gray-700/40">
            <div className="flex items-center gap-1.5 mb-1.5">
              <Info className="h-3 w-3 text-amber-500" />
              <span className="text-[11px] text-gray-400 dark:text-gray-500 uppercase tracking-wider font-medium">Keep Rate</span>
            </div>
            <p className="text-lg font-bold text-amber-400">~50<span className="text-xs text-gray-500 dark:text-gray-400 font-normal">%</span></p>
            <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-0.5">TikTok takes ~50%</p>
          </div>
        </div>

        <Separator className="bg-gray-200 dark:bg-gray-700/50" />

        <div className="space-y-3">
          <label className="text-xs text-gray-500 dark:text-gray-400 font-medium uppercase tracking-wider flex items-center gap-1.5">
            <Calculator className="h-3 w-3" />
            Calculate Earnings
          </label>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Coins className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 dark:text-gray-500" />
              <Input
                type="number"
                placeholder="Enter coins / diamonds..."
                value={calcCoins}
                onChange={(e) => setCalcCoins(e.target.value.replace(/[^0-9]/g, ''))}
                className="pl-10 h-10 bg-gray-200 dark:bg-gray-800/80 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white placeholder:text-gray-400 focus-visible:ring-pink-500 focus-visible:border-pink-500 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {presets.map((preset) => (
              <Button
                key={preset.label}
                size="sm"
                variant="outline"
                onClick={() => setCalcCoins(String(preset.coins))}
                className={`h-7 px-2.5 text-xs border-gray-300 dark:border-gray-700 text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-700/50 transition-colors ${numCoins === preset.coins ? 'bg-pink-500/20 text-pink-400 border-pink-500/30' : ''}`}
              >
                {preset.label} coins
              </Button>
            ))}
          </div>

          {numCoins > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 animate-in fade-in slide-in-from-bottom-2 duration-300">
              <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-lg p-4">
                <div className="flex items-center gap-1.5 mb-1">
                  <ArrowDown className="h-3.5 w-3.5 text-emerald-400" />
                  <span className="text-xs text-emerald-400/80 font-medium">Creator Earns</span>
                </div>
                <p className="text-2xl font-extrabold text-emerald-400">{formatUSD(creatorEarnings)}</p>
                <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">{numCoins.toLocaleString('en-US')} diamonds x {formatUSD(1 / 200)}/diamond</p>
              </div>
              <div className="bg-gray-100 dark:bg-gray-800/60 border border-gray-200 dark:border-gray-700/40 rounded-lg p-4">
                <div className="flex items-center gap-1.5 mb-1">
                  <ArrowRight className="h-3.5 w-3.5 text-gray-500 dark:text-gray-400" />
                  <span className="text-xs text-gray-500 dark:text-gray-400 font-medium">Viewer Spends</span>
                </div>
                <p className="text-2xl font-extrabold text-gray-600 dark:text-gray-300">{formatUSD(viewerCost)}</p>
                <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">{numCoins.toLocaleString('en-US')} coins x {formatUSD(1 / 65)}/coin</p>
              </div>
            </div>
          )}
        </div>

        <div className="flex items-start gap-2 bg-gray-50 dark:bg-gray-800/30 rounded-lg p-3 border border-gray-200 dark:border-gray-700/20">
          <Info className="h-3.5 w-3.5 text-gray-400 dark:text-gray-500 mt-0.5 shrink-0" />
          <p className="text-[11px] text-gray-400 dark:text-gray-500 leading-relaxed">
            Rates are approximate and may vary by region. TikTok takes approximately 50% of gift revenue. Actual payouts depend on creator level, region, and TikTok&apos;s current policies.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

/* ────────────────────────────────────────────────────────────────────
   GiftCard
   ──────────────────────────────────────────────────────────────────── */

function GiftCard({ gift }: { gift: { id: number; name: string; coinCost: number; emoji: string } }) {
  const tier = getPriceTier(gift.coinCost);
  const borderColor = TIER_BORDER_COLORS[tier];
  const bgColor = TIER_BG_COLORS[tier];
  const textColor = TIER_TEXT_COLORS[tier];
  const usdValue = gift.coinCost / 200;

  return (
    <Card className={`${borderColor} ${bgColor} border transition-all duration-200 hover:scale-[1.03] hover:shadow-lg`}>
      <CardContent className="p-4 flex flex-col items-center gap-2 text-center">
        <span className="text-3xl">{gift.emoji}</span>
        <span className="text-sm font-medium text-gray-700 dark:text-gray-200 truncate w-full">{gift.name}</span>
        <div className={`flex items-center gap-1 ${textColor}`}>
          <Coins className="h-3.5 w-3.5" />
          <span className="text-sm font-bold">{formatNumber(gift.coinCost)}</span>
        </div>
        <span className="text-[11px] text-emerald-400/80 font-medium">
          {usdValue >= 1 ? formatUSD(usdValue) : `${Math.round(usdValue * 100)}c`}
        </span>
      </CardContent>
    </Card>
  );
}

/* ────────────────────────────────────────────────────────────────────
   AccountInfoSection — fetches banned status from Kraazor profile
   ──────────────────────────────────────────────────────────────────── */

function AccountInfoSection({ region, regionLogo, isEmbedBanned, createTime, uniqueIdModifyTime }: { region?: string; regionLogo?: string | null; isEmbedBanned?: boolean | null; createTime?: number; uniqueIdModifyTime?: number }) {

  const createdStr = formatTimestamp(createTime || 0);
  const usernameChangeStr = formatTimestamp(uniqueIdModifyTime || 0);

  return (
    <Card className="bg-gradient-to-br from-amber-500/5 via-white dark:via-gray-900/80 to-pink-500/5 border-gray-200 dark:border-gray-800 overflow-hidden">
      <div className="h-1 bg-gradient-to-r from-amber-400 via-pink-400 to-cyan-400" />
      <CardContent className="p-5 space-y-4">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/20">
            <ShieldCheck className="h-4 w-4 text-amber-400" />
          </div>
          <h3 className="font-bold text-gray-800 dark:text-gray-100">Account Information</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Country */}
          <div className="bg-gray-100 dark:bg-gray-800/50 rounded-lg p-4 border border-gray-200 dark:border-gray-700/30">
            <div className="flex items-center gap-1.5 mb-2">
              <MapPin className="h-3.5 w-3.5 text-pink-400" />
              <span className="text-[11px] text-gray-400 dark:text-gray-500 uppercase tracking-wider font-medium">Country</span>
            </div>
            <div className="flex items-center gap-2">
              {regionLogo ? (
                <img src={regionLogo} alt="" className="h-6 w-8 object-cover rounded" />
              ) : region ? (
                <span className="text-xl">{countryCodeToFlag(region.slice(0, 2).toUpperCase())}</span>
              ) : null}
              <p className="text-lg font-bold text-gray-700 dark:text-gray-200">{region || 'Unknown'}</p>
            </div>
            <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-1">Account region</p>
          </div>
          {/* Banned Status */}
          <div className="bg-gray-100 dark:bg-gray-800/50 rounded-lg p-4 border border-gray-200 dark:border-gray-700/30">
            <div className="flex items-center gap-1.5 mb-2">
              {isEmbedBanned === true ? (
                <ShieldX className="h-3.5 w-3.5 text-red-400" />
              ) : isEmbedBanned === false ? (
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
              ) : (
                <Loader2 className="h-3.5 w-3.5 text-gray-400 animate-spin" />
              )}
              <span className="text-[11px] text-gray-400 dark:text-gray-500 uppercase tracking-wider font-medium">Is Banned?</span>
            </div>
            <p className={`text-lg font-bold ${isEmbedBanned === true ? 'text-red-400' : isEmbedBanned === false ? 'text-emerald-400' : 'text-gray-400'}`}>
              {isEmbedBanned === true ? 'Yes' : isEmbedBanned === false ? 'No' : 'Unknown'}
            </p>
            <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-1">Account ban status</p>
          </div>
          {/* Account Created */}
          <div className="bg-gray-100 dark:bg-gray-800/50 rounded-lg p-4 border border-gray-200 dark:border-gray-700/30">
            <div className="flex items-center gap-1.5 mb-2">
              <Calendar className="h-3.5 w-3.5 text-cyan-400" />
              <span className="text-[11px] text-gray-400 dark:text-gray-500 uppercase tracking-wider font-medium">Account Created</span>
            </div>
            <p className="text-lg font-bold text-gray-700 dark:text-gray-200">{createdStr}</p>
            <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-1">
              {createTime && createTime > 0
                ? `${Math.floor((Date.now() / 1000 - createTime) / 86400)} days ago`
                : 'Date not available'}
            </p>
          </div>
          {/* Username Changed */}
          <div className="bg-gray-100 dark:bg-gray-800/50 rounded-lg p-4 border border-gray-200 dark:border-gray-700/30">
            <div className="flex items-center gap-1.5 mb-2">
              <Clock className="h-3.5 w-3.5 text-pink-400" />
              <span className="text-[11px] text-gray-400 dark:text-gray-500 uppercase tracking-wider font-medium">Username Changed</span>
            </div>
            <p className="text-lg font-bold text-gray-700 dark:text-gray-200">{usernameChangeStr}</p>
            <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-1">
              {uniqueIdModifyTime && uniqueIdModifyTime > 0
                ? `${Math.floor((Date.now() / 1000 - uniqueIdModifyTime) / 86400)} days ago`
                : 'Never changed'}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

/* ────────────────────────────────────────────────────────────────────
   EarningsSection — fetches real data from Kraazor
   ──────────────────────────────────────────────────────────────────── */

function EarningsSection({ username, nickname }: { username: string; nickname: string }) {
  const [data, setData] = useState<KraazorData | null>(null);
  const [busy, setBusy] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    if (!username) return;
    let alive = true;
    const ctrl = new AbortController();

    (async () => {
      setBusy(true);
      setErr(null);
      try {
        const res = await fetch(`/api/kraazor/earnings/${encodeURIComponent(username)}`, { signal: ctrl.signal });
        const json = await res.json();
        if (!alive) return;
        if (json.history) {
          setData(json);
        } else {
          setErr(json.error || 'No earnings data available for this user.');
        }
      } catch (e: unknown) {
        if (!alive) return;
        setErr(e instanceof Error ? e.message : 'Failed to load earnings');
      } finally {
        if (alive) setBusy(false);
      }
    })();

    return () => { alive = false; ctrl.abort(); };
  }, [username]);

  const todayUSD = safeFloat(data?.today?.earnings_usd);
  const todayDiamonds = safeFloat(data?.today?.diamonds);
  const history = (data?.history || []).map((h) => ({
    date: h.date,
    diamonds: safeFloat(h.diamonds),
    usd: safeFloat(h.earnings_usd),
  }));
  const totalUSD = history.reduce((s, d) => s + d.usd, 0) + todayUSD;
  const totalDiamonds = history.reduce((s, d) => s + d.diamonds, 0) + todayDiamonds;
  const daysActive = history.filter((d) => d.diamonds > 0).length + (todayDiamonds > 0 ? 1 : 0);
  const maxDaily = Math.max(todayUSD, ...history.map((d) => d.usd), 1);

  const fmtUSD = (n: number) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  return (
    <div className="space-y-4">
      <Card className="bg-gradient-to-br from-emerald-500/10 via-white dark:via-gray-900/80 to-pink-500/10 border-emerald-500/20 overflow-hidden">
        <div className="h-1.5 bg-gradient-to-r from-emerald-500 via-amber-400 to-pink-500" />
        <CardContent className="p-5 space-y-4">
          {/* Header */}
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/20">
                <DollarSign className="h-4 w-4 text-emerald-400" />
              </div>
              <h3 className="font-bold text-gray-800 dark:text-gray-100">Live Gift Earnings for <span className="text-emerald-400">{nickname}</span></h3>
            </div>
            {data && (
              <Badge className="bg-emerald-500/15 text-emerald-400 border-emerald-500/25 text-xs">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mr-1.5 animate-pulse" />
                Real Data
              </Badge>
            )}
          </div>

          {/* Loading */}
          {busy && (
            <div className="space-y-3">
              <Skeleton className="h-20 w-full bg-gray-200 dark:bg-gray-800" />
              <Skeleton className="h-24 w-full bg-gray-200 dark:bg-gray-800" />
              <Skeleton className="h-48 w-full bg-gray-200 dark:bg-gray-800" />
            </div>
          )}

          {/* Error */}
          {!busy && err && (
            <div className="flex flex-col items-center gap-3 p-6 bg-red-500/5 rounded-lg border border-red-500/20">
              <AlertCircle className="h-8 w-8 text-red-400" />
              <p className="text-red-300 font-medium text-sm">Could Not Load Earnings</p>
              <p className="text-gray-400 dark:text-gray-500 text-xs max-w-md">{err}</p>
            </div>
          )}

          {/* Data */}
          {!busy && data && !err && (
            <>
              {/* Big total */}
              <div className="bg-gradient-to-r from-emerald-500/10 to-pink-500/10 rounded-xl p-5 border border-emerald-500/15 text-center">
                <p className="text-[11px] text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-1">Total Live Gift Earnings</p>
                <p className="text-4xl sm:text-5xl font-black text-emerald-400">{fmtUSD(totalUSD)}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  from <span className="text-amber-400 font-semibold">{totalDiamonds.toLocaleString()}</span> diamonds
                  &middot; <span className="text-gray-600 dark:text-gray-300">{daysActive} day(s) active</span>
                  &middot; <span className="text-gray-600 dark:text-gray-300">{history.length} days tracked</span>
                </p>
              </div>

              {/* Stats row */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-gray-100 dark:bg-gray-800/50 rounded-lg p-3.5 text-center border border-gray-200 dark:border-gray-700/30">
                  <p className="text-[10px] text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-1">Total USD</p>
                  <p className="text-xl font-bold text-emerald-400">{fmtUSD(totalUSD)}</p>
                </div>
                <div className="bg-gray-100 dark:bg-gray-800/50 rounded-lg p-3.5 text-center border border-gray-200 dark:border-gray-700/30">
                  <p className="text-[10px] text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-1">Total Diamonds</p>
                  <p className="text-xl font-bold text-amber-400">{totalDiamonds.toLocaleString()}</p>
                </div>
                <div className="bg-gray-100 dark:bg-gray-800/50 rounded-lg p-3.5 text-center border border-gray-200 dark:border-gray-700/30">
                  <p className="text-[10px] text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-1">Today</p>
                  <p className="text-xl font-bold text-pink-400">{fmtUSD(todayUSD)}</p>
                  <p className="text-[9px] text-gray-400 dark:text-gray-600">{todayDiamonds.toLocaleString()} diamonds</p>
                </div>
                <div className="bg-gray-100 dark:bg-gray-800/50 rounded-lg p-3.5 text-center border border-gray-200 dark:border-gray-700/30">
                  <p className="text-[10px] text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-1">Days Tracked</p>
                  <p className="text-xl font-bold text-cyan-400">{history.length}</p>
                  <p className="text-[9px] text-gray-400 dark:text-gray-600">{data.frequency || 'live'} updates</p>
                </div>
              </div>

              <Separator className="bg-gray-200 dark:bg-gray-700/50" />

              {/* Bar chart */}
              <div className="space-y-3">
                <div className="flex items-center gap-1.5">
                  <TrendingUp className="h-3.5 w-3.5 text-emerald-400" />
                  <h4 className="text-xs text-gray-500 dark:text-gray-400 font-medium uppercase tracking-wider">Daily Breakdown</h4>
                </div>

                {history.length > 0 && (
                  <div className="flex items-end gap-1.5 h-32 px-1">
                    {/* Today */}
                    <div className="flex-1 flex flex-col items-center gap-1">
                      <span className="text-[9px] text-emerald-400 font-medium hidden sm:block">{todayUSD > 0 ? `$${todayUSD.toFixed(0)}` : ''}</span>
                      <div className="w-full rounded-t-md transition-all duration-500 min-h-[3px] bg-gradient-to-t from-emerald-500 to-emerald-300" style={{ height: `${Math.max((todayUSD / maxDaily) * 100, 3)}%` }} />
                      <span className="text-[8px] text-emerald-500 font-bold hidden sm:block">Today</span>
                    </div>
                    {/* History bars */}
                    {history.map((day) => {
                      const pct = maxDaily > 0 ? (day.usd / maxDaily) * 100 : 0;
                      const shortDate = day.date.split('.').slice(0, 2).join('/');
                      return (
                        <div key={day.date} className="flex-1 flex flex-col items-center gap-1">
                          <span className="text-[9px] text-gray-400 dark:text-gray-500 font-medium hidden sm:block">{day.usd > 0 ? `$${day.usd.toFixed(0)}` : ''}</span>
                          <div className={`w-full rounded-t-md transition-all duration-500 min-h-[3px] ${day.usd > 0 ? 'bg-gradient-to-t from-emerald-600/60 to-emerald-400/60' : 'bg-gray-200 dark:bg-gray-800'}`} style={{ height: `${Math.max(pct, 3)}%` }} />
                          <span className="text-[8px] text-gray-400 dark:text-gray-600 hidden sm:block">{shortDate}</span>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Daily list rows */}
                <div className="space-y-1.5">
                  {/* Today */}
                  <div className="flex items-center gap-3 bg-emerald-500/5 rounded-lg px-3 py-2.5 border border-emerald-500/20">
                    <span className="text-xs w-28 shrink-0 text-emerald-400 font-bold">Today</span>
                    <div className="flex-1 h-2.5 bg-gray-200 dark:bg-gray-800 rounded-full overflow-hidden">
                      <div className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-emerald-300 transition-all duration-500" style={{ width: `${Math.max((todayUSD / maxDaily) * 100, todayUSD > 0 ? 4 : 0)}%` }} />
                    </div>
                    <span className={`text-xs font-bold w-20 text-right ${todayUSD > 0 ? 'text-emerald-400' : 'text-gray-400 dark:text-gray-600'}`}>{fmtUSD(todayUSD)}</span>
                    <span className="text-[10px] text-gray-400 dark:text-gray-600 w-20 text-right hidden sm:block">{todayDiamonds.toLocaleString()} diamonds</span>
                  </div>
                  {history.map((day) => (
                    <div key={day.date} className="flex items-center gap-3 bg-gray-50 dark:bg-gray-800/30 rounded-lg px-3 py-2 border border-gray-200 dark:border-gray-700/20">
                      <span className="text-xs w-28 shrink-0 text-gray-400 dark:text-gray-500">{day.date}</span>
                      <div className="flex-1 h-2.5 bg-gray-200 dark:bg-gray-800 rounded-full overflow-hidden">
                        <div className={`h-full rounded-full transition-all duration-500 ${day.usd > 0 ? 'bg-gradient-to-r from-emerald-600/70 to-emerald-400/70' : 'bg-gray-300 dark:bg-gray-700'}`} style={{ width: `${Math.max((day.usd / maxDaily) * 100, day.usd > 0 ? 3 : 0)}%` }} />
                      </div>
                      <span className={`text-xs font-semibold w-20 text-right ${day.usd > 0 ? 'text-emerald-400' : 'text-gray-400 dark:text-gray-600'}`}>{fmtUSD(day.usd)}</span>
                      <span className="text-[10px] text-gray-400 dark:text-gray-600 w-20 text-right hidden sm:block">{day.diamonds.toLocaleString()} diamonds</span>
                    </div>
                  ))}
                </div>
              </div>

              <Separator className="bg-gray-200 dark:bg-gray-700/50" />

              {/* Averages + Best day */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="bg-gray-50 dark:bg-gray-800/30 rounded-lg p-4 border border-gray-200 dark:border-gray-700/20">
                  <div className="flex items-center gap-1.5 mb-2">
                    <TrendingUp className="h-3.5 w-3.5 text-cyan-400" />
                    <h4 className="text-xs text-gray-500 dark:text-gray-400 font-medium uppercase tracking-wider">Averages</h4>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <p className="text-[10px] text-gray-400 dark:text-gray-500 uppercase tracking-wider">Avg/Day (USD)</p>
                      <p className="text-lg font-bold text-emerald-400">{(history.length > 0 ? totalUSD / history.length : 0).toFixed(2)}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-gray-400 dark:text-gray-500 uppercase tracking-wider">Avg/Day (diamonds)</p>
                      <p className="text-lg font-bold text-amber-400">{history.length > 0 ? Math.round(totalDiamonds / history.length).toLocaleString() : '0'}</p>
                    </div>
                  </div>
                </div>
                <div className="bg-gray-50 dark:bg-gray-800/30 rounded-lg p-4 border border-gray-200 dark:border-gray-700/20">
                  <div className="flex items-center gap-1.5 mb-2">
                    <ArrowUp className="h-3.5 w-3.5 text-pink-400" />
                    <h4 className="text-xs text-gray-500 dark:text-gray-400 font-medium uppercase tracking-wider">Best Day</h4>
                  </div>
                  {(() => {
                    const best = [...history].sort((a, b) => b.usd - a.usd)[0];
                    if (!best) return <p className="text-xs text-gray-400 dark:text-gray-600">No data</p>;
                    return (
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <p className="text-[10px] text-gray-400 dark:text-gray-500 uppercase tracking-wider">{best.date}</p>
                          <p className="text-lg font-bold text-pink-400">{fmtUSD(best.usd)}</p>
                        </div>
                        <div>
                          <p className="text-[10px] text-gray-400 dark:text-gray-500 uppercase tracking-wider">Diamonds</p>
                          <p className="text-lg font-bold text-amber-400">{best.diamonds.toLocaleString()}</p>
                        </div>
                      </div>
                    );
                  })()}
                </div>
              </div>

              <Separator className="bg-gray-200 dark:bg-gray-700/50" />

              {/* Real data badge */}
              <div className="flex items-start gap-2 bg-emerald-500/5 rounded-lg p-3 border border-emerald-500/15">
                <CheckCircle className="h-3.5 w-3.5 text-emerald-500 mt-0.5 shrink-0" />
                <p className="text-[11px] text-gray-400 dark:text-gray-500 leading-relaxed">
                  <span className="text-emerald-400 font-medium">Real data</span> — These are actual live gift earnings from @{username}&apos;s TikTok live streams. Diamond amounts and USD values are tracked in real-time across all their recent live sessions.
                </p>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

/* ────────────────────────────────────────────────────────────────────
   GiftCatalog — shared between standalone and tab
   ──────────────────────────────────────────────────────────────────── */

function GiftCatalogSection({ giftSearch, setGiftSearch, giftTier, setGiftTier, calcCoins, setCalcCoins }: {
  giftSearch: string; setGiftSearch: (v: string) => void;
  giftTier: PriceTier | 'all'; setGiftTier: (v: PriceTier | 'all') => void;
  calcCoins: string; setCalcCoins: (v: string) => void;
}) {
  const filtered = useMemo(() => {
    let f = gifts;
    if (giftTier !== 'all') f = f.filter((g) => getPriceTier(g.coinCost) === giftTier);
    if (giftSearch.trim()) {
      const q = giftSearch.toLowerCase().trim();
      f = f.filter((g) => g.name.toLowerCase().includes(q));
    }
    return f;
  }, [giftSearch, giftTier]);

  return (
    <div className="space-y-5">
      <GiftValueCalculator calcCoins={calcCoins} setCalcCoins={setCalcCoins} />
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 dark:text-gray-500" />
            <Input placeholder="Search gifts..." value={giftSearch} onChange={(e) => setGiftSearch(e.target.value)} className="pl-10 h-10 bg-gray-100 dark:bg-gray-900 border-gray-300 dark:border-gray-700 text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-500 focus-visible:ring-pink-500 focus-visible:border-pink-500" />
          </div>
          <div className="flex items-center gap-2 text-gray-400 dark:text-gray-500 text-sm shrink-0">
            <Coins className="h-4 w-4 text-amber-400" />
            <span>{filtered.length} gifts</span>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant={giftTier === 'all' ? 'default' : 'outline'} onClick={() => setGiftTier('all')} className={giftTier === 'all' ? 'bg-pink-500/20 text-pink-400 border-pink-500/30 hover:bg-pink-500/30' : 'border-gray-300 dark:border-gray-700 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'}>
            <Filter className="h-3 w-3 mr-1" />
            All
          </Button>
          {PRICE_TIERS.map((tier) => (
            <Button key={tier.key} size="sm" variant={giftTier === tier.key ? 'default' : 'outline'} onClick={() => setGiftTier(tier.key)} className={giftTier === tier.key ? `${tier.color.replace('border-', 'bg-').replace('/50', '/20')} text-gray-700 dark:text-gray-200 hover:opacity-90` : 'border-gray-300 dark:border-gray-700 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'}>
              {tier.label}
              <span className="ml-1 text-xs opacity-70">({tier.range})</span>
            </Button>
          ))}
        </div>
      </div>
      {filtered.length === 0 ? (
        <Card className="border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900/40">
          <CardContent className="flex flex-col items-center gap-3 p-12">
            <Gift className="h-10 w-10 text-gray-400 dark:text-gray-600" />
            <p className="text-gray-500 dark:text-gray-400 font-medium">No gifts found</p>
            <p className="text-gray-400 dark:text-gray-500 text-sm">Try adjusting your search or filter.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
          {filtered.map((gift) => <GiftCard key={gift.id} gift={gift} />)}
        </div>
      )}
    </div>
  );
}

/* ────────────────────────────────────────────────────────────────────
   MAIN PAGE
   ──────────────────────────────────────────────────────────────────── */

export default function Home() {
  const [searchInput, setSearchInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<UserSearchResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { theme, setTheme } = useTheme();

  const handleSearch = useCallback(async () => {
    const trimmed = searchInput.trim();
    if (!trimmed) return;
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const data = await fetchFullUser(trimmed);
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred.');
    } finally {
      setLoading(false);
    }
  }, [searchInput]);

  const userRegion = result?.userInfo.region;
  const userRegionFlag = userRegion ? countryCodeToFlag(userRegion) : null;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-white flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-gray-200 dark:border-gray-800/60 bg-gray-50/80 dark:bg-gray-950/80 backdrop-blur-xl">
        <div className="mx-auto max-w-6xl flex items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-pink-500 to-cyan-400">
              <Clapperboard className="h-5 w-5 text-white" />
            </div>
            <h1 className="text-lg font-bold tracking-tight">
              <span className="text-pink-400">TikTok</span>{' '}
              <span className="text-gray-600 dark:text-gray-300">Lookup</span>
            </h1>
          </div>

          <Button variant="ghost" size="icon" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} className="relative h-9 w-9">
            <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
            <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
            <span className="sr-only">Toggle theme</span>
          </Button>
        </div>
      </header>

      {/* Main */}
      <main className="flex-1 mx-auto w-full max-w-6xl px-4 sm:px-6 py-8 space-y-8">
        {/* Search */}
        <section className="flex flex-col items-center gap-6 pt-4 pb-2">
          <div className="text-center space-y-2 max-w-xl">
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              Discover TikTok{' '}
              <span className="bg-gradient-to-r from-pink-400 to-cyan-400 bg-clip-text text-transparent">Profiles</span>
            </h2>
            <p className="text-gray-500 dark:text-gray-400 text-sm sm:text-base">
              Enter any TikTok username to view profile info, posts, and real live gift earnings.
            </p>
          </div>

          <div className="flex w-full max-w-lg gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 dark:text-gray-500" />
              <Input
                placeholder="Enter TikTok username..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') handleSearch(); }}
                className="pl-10 h-11 bg-gray-100 dark:bg-gray-900 border-gray-300 dark:border-gray-700 text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-500 focus-visible:ring-pink-500 focus-visible:border-pink-500"
                disabled={loading}
              />
            </div>
            <Button
              onClick={handleSearch}
              disabled={loading || !searchInput.trim()}
              className="h-11 px-6 bg-gradient-to-r from-pink-500 to-pink-600 hover:from-pink-600 hover:to-pink-700 text-white font-semibold transition-all duration-200"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Search className="h-4 w-4 mr-2" />}
              Search
            </Button>
          </div>

          {loading && (
            <div className="w-full max-w-2xl space-y-4 animate-in fade-in duration-300">
              <Card className="bg-gray-100 dark:bg-gray-900/50 border-gray-200 dark:border-gray-800">
                <CardContent className="p-6">
                  <div className="flex items-center gap-4">
                    <Skeleton className="h-20 w-20 rounded-full bg-gray-200 dark:bg-gray-800" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-6 w-48 bg-gray-200 dark:bg-gray-800" />
                      <Skeleton className="h-4 w-32 bg-gray-200 dark:bg-gray-800" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </section>

        {/* Error */}
        {error && !loading && (
          <Card className="border-red-500/20 bg-red-500/5">
            <CardContent className="flex items-center gap-3 p-5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-500/10">
                <AlertCircle className="h-5 w-5 text-red-400" />
              </div>
              <div>
                <p className="font-medium text-red-300">Something went wrong</p>
                <p className="text-sm text-red-400/70 mt-0.5">{error}</p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Results */}
        {result && !loading && (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Profile Card */}
            <Card className="bg-white dark:bg-gray-900/60 border-gray-200 dark:border-gray-800 overflow-hidden">
              <div className="h-1.5 bg-gradient-to-r from-pink-500 via-rose-400 to-cyan-400" />
              <CardContent className="p-6 sm:p-8">
                <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
                  <div className="relative">
                    <Avatar className="h-24 w-24 sm:h-28 sm:w-28 ring-4 ring-pink-500/30">
                      <AvatarImage src={result.userInfo.avatarLarger || result.userInfo.avatarMedium} alt={result.userInfo.nickname} className="object-cover" />
                      <AvatarFallback className="bg-gray-200 dark:bg-gray-800 text-gray-400 dark:text-white text-2xl">{result.userInfo.nickname?.[0] || '?'}</AvatarFallback>
                    </Avatar>
                    {result.userInfo.verified && (
                      <div className="absolute -bottom-1 -right-1 h-7 w-7 rounded-full bg-cyan-500 flex items-center justify-center ring-2 ring-white dark:ring-gray-900">
                        <CheckCircle className="h-4 w-4 text-white" />
                      </div>
                    )}
                  </div>

                  <div className="flex-1 text-center sm:text-left space-y-2 min-w-0">
                    <div className="flex items-center justify-center sm:justify-start gap-2 flex-wrap">
                      <h2 className="text-2xl sm:text-3xl font-bold truncate text-gray-900 dark:text-white">{result.userInfo.nickname}</h2>
                      {result.userInfo.verified && <Badge className="bg-cyan-500/10 text-cyan-400 border-cyan-500/20 hover:bg-cyan-500/20">Verified</Badge>}
                      {result.userInfo.privateAccount && <Badge variant="outline" className="border-gray-300 dark:border-gray-600 text-gray-500 dark:text-gray-400"><ShieldAlert className="h-3 w-3 mr-1" />Private</Badge>}
                      {result.live && <Badge className="bg-red-500/20 text-red-400 border-red-500/30 animate-pulse"><Radio className="h-3 w-3 mr-1" />LIVE</Badge>}
                    </div>
                    <p className="text-gray-500 dark:text-gray-400 text-sm sm:text-base">@{result.userInfo.uniqueId}</p>
                    <div className="flex items-center justify-center sm:justify-start gap-2 flex-wrap">
                      {userRegion && <Badge variant="outline" className="border-gray-300 dark:border-gray-700 text-gray-500 dark:text-gray-400 text-xs"><MapPin className="h-3 w-3 mr-1" />{userRegionFlag} {COUNTRY_NAMES[userRegion?.toUpperCase()] || userRegion?.toUpperCase()}</Badge>}
                      <Badge variant="outline" className="border-gray-300 dark:border-gray-700 text-gray-500 dark:text-gray-400 text-xs"><Video className="h-3 w-3 mr-1" />{formatNumber(result.stats.videoCount)} videos</Badge>
                    </div>
                    {result.userInfo.signature && <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed max-w-lg mt-1">{result.userInfo.signature}</p>}
                    <div className="pt-2">
                      <a href={`https://www.tiktok.com/@${result.userInfo.uniqueId}`} target="_blank" rel="noopener noreferrer">
                        <Button variant="outline" size="sm" className="border-gray-300 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:bg-pink-500/10 hover:text-pink-400 hover:border-pink-500/30 transition-colors">
                          <ExternalLink className="h-3.5 w-3.5 mr-1.5" />
                          View on TikTok
                        </Button>
                      </a>
                    </div>
                  </div>
                </div>

                <Separator className="my-6 bg-gray-200 dark:bg-gray-800" />

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-2xl mx-auto sm:mx-0">
                  <StatBox icon={<Users className="h-5 w-5" />} label="Followers" value={formatNumber(result.stats.followerCount)} color="pink" />
                  <StatBox icon={<User className="h-5 w-5" />} label="Following" value={formatNumber(result.stats.followingCount)} color="cyan" />
                  <StatBox icon={<Heart className="h-5 w-5" />} label="Likes" value={formatNumber(result.stats.heartCount)} color="rose" />
                  <StatBox icon={<Video className="h-5 w-5" />} label="Videos" value={formatNumber(result.stats.videoCount)} color="amber" />
                </div>
              </CardContent>
            </Card>

            {/* Tabs */}
            <Tabs defaultValue="earnings" className="w-full">
              <TabsList className="bg-gray-100 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 w-full sm:w-auto flex">
                <TabsTrigger value="profile" className="data-[state=active]:bg-pink-500/10 data-[state=active]:text-pink-400 flex-1 sm:flex-none">
                  <TrendingUp className="h-4 w-4 mr-1.5 hidden sm:inline-block" />
                  Profile
                </TabsTrigger>
                <TabsTrigger value="posts" className="data-[state=active]:bg-pink-500/10 data-[state=active]:text-pink-400 flex-1 sm:flex-none">
                  <Video className="h-4 w-4 mr-1.5 hidden sm:inline-block" />
                  Posts
                </TabsTrigger>
                <TabsTrigger value="earnings" className="data-[state=active]:bg-emerald-500/10 data-[state=active]:text-emerald-400 flex-1 sm:flex-none">
                  <DollarSign className="h-4 w-4 mr-1.5 hidden sm:inline-block" />
                  Earnings
                </TabsTrigger>
              </TabsList>

              <TabsContent value="profile" className="mt-4">
                <div className="space-y-4">
                  <AccountInfoSection region={result.userInfo.region} regionLogo={result.userInfo.regionLogo} isEmbedBanned={result.userInfo.isEmbedBanned} createTime={result.userInfo.createTime} uniqueIdModifyTime={result.userInfo.uniqueIdModifyTime} />
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Card className="bg-white dark:bg-gray-900/60 border-gray-200 dark:border-gray-800">
                    <CardContent className="p-5 space-y-4">
                      <div className="flex items-center gap-2">
                        <Sparkles className="h-4 w-4 text-pink-400" />
                        <h3 className="font-semibold text-gray-700 dark:text-gray-200">About</h3>
                      </div>
                      <div className="space-y-3 text-sm">
                        <ProfileField label="Username" value={`@${result.userInfo.uniqueId}`} />
                        <ProfileField label="Display Name" value={result.userInfo.nickname} />
                        <ProfileField label="Bio" value={result.userInfo.signature || 'No bio set'} />
                        {userRegion && <ProfileField label="Region" value={`${userRegionFlag} ${COUNTRY_NAMES[userRegion?.toUpperCase()] || userRegion?.toUpperCase()}`} />}
                        <ProfileField label="User ID" value={result.userInfo.id} />
                        <ProfileField label="Verified" value={result.userInfo.verified ? 'Yes' : 'No'} highlight={result.userInfo.verified ? 'cyan' : undefined} />
                        <ProfileField label="Private" value={result.userInfo.privateAccount ? 'Yes' : 'No'} />
                      </div>
                    </CardContent>
                  </Card>
                  <Card className="bg-white dark:bg-gray-900/60 border-gray-200 dark:border-gray-800">
                    <CardContent className="p-5 space-y-4">
                      <div className="flex items-center gap-2">
                        <TrendingUp className="h-4 w-4 text-cyan-400" />
                        <h3 className="font-semibold text-gray-700 dark:text-gray-200">Statistics</h3>
                      </div>
                      <div className="space-y-3 text-sm">
                        <ProfileField label="Followers" value={formatNumber(result.stats.followerCount)} highlight="pink" />
                        <ProfileField label="Following" value={formatNumber(result.stats.followingCount)} highlight="cyan" />
                        <ProfileField label="Total Likes" value={formatNumber(result.stats.heartCount)} highlight="rose" />
                        <ProfileField label="Videos" value={formatNumber(result.stats.videoCount)} highlight="amber" />
                      </div>
                    </CardContent>
                  </Card>
                </div>
                </div>
              </TabsContent>

              <TabsContent value="posts" className="mt-4">
                {result.userInfo.privateAccount ? (
                  <Card className="border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900/40">
                    <CardContent className="flex flex-col items-center gap-3 p-12">
                      <ShieldAlert className="h-10 w-10 text-gray-400 dark:text-gray-600" />
                      <p className="text-gray-500 dark:text-gray-400 font-medium">This account is private</p>
                    </CardContent>
                  </Card>
                ) : result.posts.length === 0 ? (
                  <Card className="border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900/40">
                    <CardContent className="flex flex-col items-center gap-3 p-12">
                      <Video className="h-10 w-10 text-gray-400 dark:text-gray-600" />
                      <p className="text-gray-500 dark:text-gray-400 font-medium">No posts found</p>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {result.posts.map((post) => <PostCard key={post.id} post={post} />)}
                  </div>
                )}
              </TabsContent>

              <TabsContent value="earnings" className="mt-4">
                <EarningsSection username={result.userInfo.uniqueId} nickname={result.userInfo.nickname} />
              </TabsContent>
            </Tabs>
          </div>
        )}


      </main>

      {/* Footer */}
      <footer className="border-t border-gray-200 dark:border-gray-800/60 bg-gray-50 dark:bg-gray-950 mt-auto">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-gray-400 dark:text-gray-500">
          <p>TikTok Lookup &mdash; Profile Analyzer Tool</p>
        </div>
      </footer>
    </div>
  );
}
