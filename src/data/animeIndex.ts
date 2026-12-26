import { ANIME_PART_1, type AnimeCategoryId, type RawAnimeSite } from './animeDataPart1';
import { ANIME_PART_2 } from './animeDataPart2';

export type { AnimeCategoryId, RawAnimeSite };

export interface AnimeSite extends RawAnimeSite {
  id: string;
  indexCode: string;
  domain: string;
}

export interface CategoryMeta {
  id: AnimeCategoryId;
  label: string;
  shortLabel: string;
  jpLabel: string;
  description: string;
  nsfw?: boolean;
}

export const CATEGORIES: CategoryMeta[] = [
  {
    id: 'streaming',
    label: 'Underground & Rare Streaming',
    shortLabel: 'Streaming',
    jpLabel: '配信',
    description: 'Verified live 1080p sub/dub streaming hubs, mini-encodes, vintage archives, and zero-paywall players.',
  },
  {
    id: 'manga',
    label: 'Manga, Manhwa & Raws',
    shortLabel: 'Manga & Raws',
    jpLabel: '漫画',
    description: 'Ad-free scanlation readers, proxy viewers, yuri/doujin archives, and Japanese magazine raw hubs.',
  },
  {
    id: 'novels',
    label: 'Light Novels & Visual Novels',
    shortLabel: 'Novels & VNs',
    jpLabel: '小説',
    description: 'Japanese Narou/Kakuyomu raws, EPUB & Yomitan readers, VNDB, Baka-Tsuki, and indie visual novels.',
  },
  {
    id: 'donghua',
    label: 'Donghua & Asian Animation',
    shortLabel: 'Donghua',
    jpLabel: '動画',
    description: 'Verified free community hubs for 4K/1080p 3D & 2D Chinese donghua with fast English subs.',
  },
  {
    id: 'torrents',
    label: 'Torrents & Direct Downloads',
    shortLabel: 'Torrents & DL',
    jpLabel: '取得',
    description: 'Public & private anime trackers, Blu-ray quality indexes (SeaDex), and direct batch archives.',
  },
  {
    id: 'apps',
    label: 'Apps, Players & Self-Hosting',
    shortLabel: 'Apps & Players',
    jpLabel: '道具',
    description: 'Desktop/Android/iOS streaming & manga clients, mpv + Anime4K shaders, and Jellyfin/Komga.',
  },
  {
    id: 'trackers',
    label: 'Trackers, Charts & Databases',
    shortLabel: 'Trackers & DB',
    jpLabel: '記録',
    description: 'Watchlist trackers, seasonal airing countdowns, watch-order graphs, and screenshot search.',
  },
  {
    id: 'sakuga',
    label: 'Sakuga, Art & Wallpapers',
    shortLabel: 'Sakuga & Art',
    jpLabel: '作画',
    description: 'Key-animator cut archives, production settei sheets, 4K wallpapers, Pixiv, and figure DBs.',
  },
  {
    id: 'music',
    label: 'Music, OSTs & Radio',
    shortLabel: 'Music & OST',
    jpLabel: '音楽',
    description: 'Creditless 1080p OP/ED archives, 24/7 ad-free anime radio, FLAC OST downloads, and AMQ.',
  },
  {
    id: 'tools',
    label: 'Indexes, Subtitles & Learning',
    shortLabel: 'Indexes & Subs',
    jpLabel: '辞典',
    description: 'Live-updated community indexes, Japanese subtitle dumps, Anki mining tools, and communities.',
  },
  {
    id: 'hentai',
    label: '18+ Hentai & Ecchi Vault',
    shortLabel: '18+ Hentai',
    jpLabel: '成人',
    description: 'Opt-in 18+ directory covering uncensored 1080p hentai streams, doujinshi readers, and eroge.',
    nsfw: true,
  },
];

function extractDomain(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}

const MERGED_RAW: RawAnimeSite[] = [];
for (const cat of CATEGORIES) {
  for (const item of [...ANIME_PART_1, ...ANIME_PART_2]) {
    if (item.category === cat.id) MERGED_RAW.push(item);
  }
}

export const ALL_ANIME_SITES: AnimeSite[] = MERGED_RAW.map((item, i) => ({
  ...item,
  id: `anime-${i + 1}`,
  indexCode: String(i + 1).padStart(3, '0'),
  domain: extractDomain(item.url),
}));

export const CATEGORY_MAP: Record<AnimeCategoryId, CategoryMeta> = Object.fromEntries(
  CATEGORIES.map((c) => [c.id, c])
) as Record<AnimeCategoryId, CategoryMeta>;

export const ANIME_STATS = {
  total: ALL_ANIME_SITES.length,
  sfw: ALL_ANIME_SITES.filter((s) => !s.nsfw).length,
  nsfw: ALL_ANIME_SITES.filter((s) => s.nsfw).length,
  topPicks: ALL_ANIME_SITES.filter((s) => s.topPick && !s.nsfw).length,
  categories: CATEGORIES.length,
};

export const CREDIT_PROFILES = [
  {
    displayName: 'Forhanix',
    handle: '@forhanix',
    url: 'https://x.com/forhanix',
    avatar: '/forhanix-avatar.jpg',
  },
] as const;
