import type { AnimeSite } from './animeIndex';

// ---- New in vault (curated set, addedDate = when featured in the vault) ----
export const NEW_SITES: Record<string, string> = {
  Sudatchi: '2026-12-25',
  'RiveStream Anime': '2026-12-25',
  Kagane: '2026-12-25',
  'Hive Toon (Void Scans)': '2026-12-25',
  VyManga: '2026-12-25',
  DonghuaLife: '2026-12-25',
  Haruneko: '2026-12-25',
  AnimeKaizoku: '2026-12-25',
  CloudStream: '2026-12-25',
  Otraku: '2026-12-25',
  'Shoboi Calendar': '2026-12-25',
  'Settei Dreams': '2026-12-25',
  'Fancaps Anime': '2026-12-25',
  'KHInsider OSTs': '2026-12-25',
  'Sora / Anime Extensions': '2026-12-25',
};

export const isNewSite = (site: AnimeSite): boolean => site.name in NEW_SITES;

// ---- Trending seed order (shown until real click counts build up; no fake counts) ----
export const TRENDING_SEED_NAMES = [
  'Miruro',
  'KotoPlay',
  'animepahe',
  'Nyaa.si',
  'WeebCentral',
  'Comick',
  'AniZone',
  'Sakugabooru',
  'SubsPlease',
  'MangaFire',
];

// ---- Feature filters, derived honestly from catalog tags/summary/category ----
const text = (s: AnimeSite) => `${s.name} ${s.summary} ${s.tags.join(' ')}`.toLowerCase();

export type FeatureFilter = 'nosignup' | 'noads' | 'dub' | 'sub' | 'download' | 'new';

export function matchesFeature(site: AnimeSite, f: FeatureFilter): boolean {
  const t = text(site);
  switch (f) {
    case 'new':
      return isNewSite(site);
    case 'noads':
      return /no ads|ad-free|zero ads|ad-light|low ads|minimal ads|without ads/.test(t);
    case 'dub':
      return /\bdub\b|dubs|dual audio/.test(t);
    case 'sub':
      return /\bsub\b|subs|softsub|hardsub|subtitle/.test(t);
    case 'download':
      return site.category === 'torrents' || /download|direct dl|torrent|\bbatch\b/.test(t);
    case 'nosignup': {
      // Browse/watch/read categories work without an account unless the entry
      // itself says invite/account/login is required.
      if (/private tracker|invite.only|account required|login required|sign.?up required/.test(t))
        return false;
      return ['streaming', 'manga', 'novels', 'donghua', 'sakuga', 'music'].includes(
        site.category
      );
    }
  }
}
