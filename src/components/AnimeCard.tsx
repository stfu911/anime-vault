import { memo, useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  BookmarkSimple,
  Browser,
  Check,
  Copy,
  Sparkle,
  WarningOctagon,
} from '@phosphor-icons/react';
import { CATEGORY_MAP, type AnimeSite } from '../data/animeIndex';
import { SITE_STATUS, STATUS_CHECKED_AT } from '../data/siteStatus';
import { isNewSite } from '../data/vaultFeatures';
import { SakugaButton } from './SakugaButton';
import { SiteFavicon } from './SiteFavicon';

async function copyUrl(text: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(text);
    return;
  } catch {
    // fallback
  }
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  document.execCommand('copy');
  document.body.removeChild(ta);
}

interface AnimeCardProps {
  site: AnimeSite;
  saved: boolean;
  highlighted?: boolean;
  viewMode?: 'grid' | 'list';
  onToggleSave: (id: string) => void;
  onOpenInterface: (site: AnimeSite) => void;
  onTagClick?: (tag: string) => void;
  onVisit?: (site: AnimeSite) => void;
  priority?: boolean;
}


export const AnimeCard = memo(function AnimeCard({
  site,
  saved,
  highlighted = false,
  viewMode = 'grid',
  onToggleSave,
  onOpenInterface,
  onTagClick,
  onVisit,
  priority = false,
}: AnimeCardProps) {
  const [copied, setCopied] = useState(false);
  const [previewStage, setPreviewStage] = useState(0); // 0 thum, 1 mshots, 2 placeholder
  const [previewLoaded, setPreviewLoaded] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const catMeta = CATEGORY_MAP[site.category];
  const status = SITE_STATUS[site.id] ?? 'up';
  const statusDot =
    status === 'down' ? 'bg-[#6B726B]' : status === 'blocked' ? 'bg-[#E6C677]' : 'bg-[#7ED493]';
  const statusTitle =
    status === 'down'
      ? `Down — checked ${STATUS_CHECKED_AT}`
      : status === 'blocked'
        ? `Bot-blocked but active — checked ${STATUS_CHECKED_AT}`
        : `Live — checked ${STATUS_CHECKED_AT}`;
  const isNsfw = !!site.nsfw;
  const previewSrc =
    previewStage === 0
      ? `https://image.thum.io/get/width/640/crop/400/noanimate/${site.url}`
      : `https://s0.wp.com/mshots/v1/${encodeURIComponent(site.url)}?w=640`;

  const handleCopy = async () => {
    await copyUrl(site.url);
    setCopied(true);
    if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setCopied(false), 1500);
  };

  if (viewMode === 'list') {
    return (
      <article
        id={site.id}
        className={`anime-card anime-card--row px-4 py-3 flex flex-col md:flex-row md:items-center justify-between gap-3 ${
          isNsfw ? 'anime-card--nsfw' : ''
        } ${highlighted ? 'anime-card--highlighted' : ''}`}
      >
        <div className="flex items-start md:items-center gap-3 min-w-0 flex-1">
          <SiteFavicon domain={site.domain} name={site.name} nsfw={isNsfw} size="sm" />

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={() => onOpenInterface(site)}
                className={`text-[15px] font-semibold tracking-[-0.015em] text-[#F2EFE6] bg-transparent border-0 p-0 cursor-pointer transition-colors ${
                  isNsfw ? 'hover:text-[#F3A6A6]' : 'hover:text-[#F2D893]'
                }`}
              >
                {site.name}
              </button>
              <span className="font-mono-tech text-[11px] text-[#768078] truncate max-w-[170px]">
                {site.domain}
              </span>
              <span
                className={`text-[10.5px] font-medium px-2 py-0.5 rounded-full shrink-0 ${
                  isNsfw
                    ? 'bg-[#E58080]/14 text-[#F3A6A6]'
                    : 'bg-[#E6C677]/14 text-[#E6C677]'
                }`}
              >
                {catMeta.shortLabel}
              </span>
              <span className={`w-2 h-2 rounded-full shrink-0 ${statusDot}`} title={statusTitle} />
              {isNewSite(site) && (
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-[#7ED493]/18 text-[#7ED493] shrink-0">
                  NEW
                </span>
              )}
              {status === 'down' && (
                <span className="text-[10px] font-medium px-1.5 py-0.5 rounded-full bg-[#F2EFE6]/10 text-[#AEB6AE] shrink-0">
                  Down
                </span>
              )}
            </div>
            <p className="text-[12.5px] text-[#AEB6AE] mt-0.5 m-0 md:truncate">{site.summary}</p>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 shrink-0 pl-8 md:pl-0">
          <button
            type="button"
            onClick={() => onToggleSave(site.id)}
            aria-label={saved ? `Remove ${site.name} from saved` : `Save ${site.name}`}
            aria-pressed={saved}
            className={`p-1.5 rounded-[8px] border transition-colors cursor-pointer shrink-0 ${
              saved
                ? isNsfw
                  ? 'bg-[#E58080] text-[#0E1311] border-[#F3A6A6]'
                  : 'bg-[#E6C677] text-[#0E1311] border-[#F2D893]'
                : 'bg-[#18211D]/80 text-[#AEB6AE] border-[#F2EFE6]/12 hover:text-[#F2EFE6] hover:border-[#F2EFE6]/28'
            }`}
          >
            <BookmarkSimple size={14} weight={saved ? 'fill' : 'regular'} />
          </button>

          <SakugaButton
            variant="compact"
            onClick={() => onOpenInterface(site)}
            ariaLabel={`Open ${site.name} interface in tab`}
          >
            <span className="inline-flex items-center gap-1.5">
              <Browser size={13} weight="bold" aria-hidden="true" />
              <span>Tab</span>
            </span>
          </SakugaButton>

          <SakugaButton
            variant="compact"
            href={site.url}
            onClick={() => onVisit?.(site)}
            target="_blank"
            rel="noopener noreferrer"
            isActive={!isNsfw && !!site.topPick}
            isNsfw={isNsfw}
            ariaLabel={`Open ${site.name}`}
          >
            <span className="inline-flex items-center gap-1">
              <span>Visit</span>
              <ArrowUpRight size={12} weight="bold" aria-hidden="true" />
            </span>
          </SakugaButton>
        </div>
      </article>
    );
  }


  return (
    <article
      id={site.id}
      className={`anime-card flex flex-col justify-between overflow-hidden ${status === 'down' ? 'opacity-60' : ''} ${
        isNsfw ? 'anime-card--nsfw' : ''
      } ${highlighted ? 'anime-card--highlighted' : ''}`}
    >
      <div>
        {/* Minimal Browser Tab Chrome */}
        <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 bg-[#0C120F]/85 border-b border-[#F2EFE6]/10">
          <div className="flex items-center gap-2 min-w-0">
            <span className={`w-2 h-2 rounded-full shrink-0 ${statusDot}`} title={statusTitle} />
            <SiteFavicon domain={site.domain} name={site.name} nsfw={isNsfw} size="sm" />
            <span className="font-mono-tech text-[11px] text-[#C8CFC8] truncate">
              {site.domain}
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => onToggleSave(site.id)}
              aria-label={saved ? `Remove ${site.name} from saved` : `Save ${site.name}`}
              aria-pressed={saved}
              className={`p-1 rounded-[7px] border transition-colors cursor-pointer shrink-0 ${
                saved
                  ? isNsfw
                    ? 'bg-[#E58080] text-[#0E1311] border-[#F3A6A6]'
                    : 'bg-[#E6C677] text-[#0E1311] border-[#F2D893]'
                  : 'bg-[#18211D]/75 text-[#AEB6AE] border-[#F2EFE6]/10 hover:text-[#F2EFE6] hover:border-[#F2EFE6]/25'
              }`}
            >
              <BookmarkSimple size={13} weight={saved ? 'fill' : 'regular'} />
            </button>
          </div>
        </div>

        {/* Fast screenshot preview (live iframe only in modal on click) */}
        <div
          style={{ contain: 'strict' }}
          className="group relative w-full aspect-[16/10] bg-[#0D1310] overflow-hidden border-b border-[#F2EFE6]/10"
        >
          {/* Instant First-Paint Dark Site Card */}
          <div className="absolute inset-0 flex flex-col justify-between p-3.5 bg-gradient-to-br from-[#131C18] via-[#0E1512] to-[#18231D]">
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#F2EFE6]/8">
              <div className="flex items-center gap-1.5 min-w-0">
                <SiteFavicon domain={site.domain} name={site.name} nsfw={isNsfw} size="sm" />
                <span className="text-[11px] font-semibold text-[#E8E4D8] truncate">
                  {site.name}
                </span>
              </div>
              <span className="font-mono-tech text-[9px] px-1.5 py-0.5 rounded bg-[#F2EFE6]/6 text-[#9FA9A0] shrink-0">
                {catMeta.shortLabel}
              </span>
            </div>

            <div className="my-auto py-2 flex items-center gap-3">
              <div className="w-11 h-11 rounded-[11px] bg-[#0B100E]/80 border border-[#E6C677]/25 flex items-center justify-center shrink-0">
                <SiteFavicon domain={site.domain} name={site.name} nsfw={isNsfw} size="md" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-editorial text-[22px] leading-tight text-[#F2EFE6] truncate">
                  {site.name}
                </div>
                <div className="font-mono-tech text-[10px] text-[#E6C677]/80 truncate mt-0.5">
                  https://{site.domain}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-1.5 pt-2 border-t border-[#F2EFE6]/8">
              <div className="h-6 rounded-[6px] bg-[#F2EFE6]/[0.05] border border-[#F2EFE6]/[0.06] px-2 flex items-center">
                <span className="w-1.5 h-1.5 rounded-full bg-[#E6C677]/65 mr-1.5 shrink-0" />
                <span className="font-mono-tech text-[9px] text-[#8E9890] truncate">
                  {catMeta.shortLabel}
                </span>
              </div>
              <div className="h-6 rounded-[6px] bg-[#F2EFE6]/[0.04] border border-[#F2EFE6]/[0.05] px-2 flex items-center">
                <span className="font-mono-tech text-[9px] text-[#768078] truncate">
                  {site.tags[0] ?? 'Rare'}
                </span>
              </div>
              <div className="h-6 rounded-[6px] bg-[#E6C677]/[0.1] border border-[#E6C677]/20 px-2 flex items-center justify-center">
                <span className="font-mono-tech text-[9px] text-[#E6C677] font-semibold">
                  {'Preview'}
                </span>
              </div>
            </div>
          </div>

          {previewStage < 2 && (
            <img
              src={previewSrc}
              alt={`${site.name} preview`}
              loading={priority ? 'eager' : 'lazy'}
              fetchPriority={priority ? 'high' : 'auto'}
              decoding="async"
              referrerPolicy="no-referrer"
              onLoad={() => setPreviewLoaded(true)}
              onError={() => { setPreviewLoaded(false); setPreviewStage((v) => v + 1); }}
              className={`absolute inset-0 z-10 w-full h-full object-cover object-top transition-opacity duration-200 ${previewLoaded ? 'opacity-100' : 'opacity-0'}`}
            />
          )}

          {/* Hover Click-to-Expand Overlay */}
          {true && (
            <button
              type="button"
              onClick={() => onOpenInterface(site)}
              aria-label={`Open ${site.name} website interface inside a tab`}
              className="absolute inset-0 z-20 w-full h-full bg-gradient-to-t from-[#0B100E]/82 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-150 border-0 p-3 flex items-end justify-between cursor-pointer text-left"
            >
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#0E1411]/92 border border-[#E6C677]/50 text-[11px] font-semibold text-[#F2D893]">
                <Browser size={12} weight="bold" />
                <span>Open Full Tab</span>
              </span>
              <span className="inline-flex items-center gap-1 font-mono-tech text-[10px] text-[#F2EFE6]/90 bg-[#0E1411]/88 px-2 py-0.5 rounded-full border border-[#F2EFE6]/14">
                <span
                  className="w-1.5 h-1.5 rounded-full bg-[#7ED493]"
                />
                <span>LIVE</span>
              </span>
            </button>
          )}
        </div>

        {/* Clean Card Body */}
        <div className="p-4">
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <h3 className="text-[16px] font-semibold tracking-[-0.015em] leading-snug text-[#F2EFE6] truncate m-0">
              <button
                type="button"
                onClick={() => onOpenInterface(site)}
                className={`text-inherit bg-transparent border-0 p-0 cursor-pointer font-semibold transition-colors text-left truncate max-w-full ${
                  isNsfw ? 'hover:text-[#F3A6A6]' : 'hover:text-[#F2D893]'
                }`}
              >
                {site.name}
              </button>
            </h3>

            <div className="flex items-center gap-1 shrink-0">
              <span
                className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${
                  isNsfw
                    ? 'bg-[#E58080]/14 text-[#F3A6A6]'
                    : 'bg-[#E6C677]/14 text-[#E6C677]'
                }`}
              >
                {catMeta.shortLabel}
              </span>
              {isNewSite(site) && (
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-[#7ED493]/18 text-[#7ED493]">
                  NEW
                </span>
              )}
              {status === 'down' && (
                <span className="text-[10px] font-medium px-1.5 py-0.5 rounded-full bg-[#F2EFE6]/10 text-[#AEB6AE]">
                  Down
                </span>
              )}
              {site.topPick && !isNsfw && (
                <span className="inline-flex items-center gap-0.5 text-[10px] font-medium px-1.5 py-0.5 rounded-full bg-[#F2EFE6]/10 text-[#F2EFE6]">
                  <Sparkle size={9} weight="fill" className="text-[#E6C677]" aria-hidden="true" />
                  <span>Top</span>
                </span>
              )}
              {isNsfw && (
                <span className="inline-flex items-center gap-0.5 text-[10px] font-medium px-1.5 py-0.5 rounded-full bg-[#E58080]/20 text-[#F3A6A6]">
                  <WarningOctagon size={9} weight="fill" aria-hidden="true" />
                  <span>18+</span>
                </span>
              )}
            </div>
          </div>

          <p className="text-[13px] leading-[1.52] text-[#AEB6AE] mt-1 mb-3 line-clamp-2">
            {site.summary}
          </p>

          <div className="flex flex-wrap gap-1.5">
            {site.tags.map((tag) =>
              onTagClick ? (
                <button
                  key={tag}
                  type="button"
                  onClick={() => onTagClick(tag)}
                  title={`Filter by ${tag}`}
                  className="text-[10.5px] font-medium px-2 py-0.5 rounded-full bg-[#18211D]/85 border border-[#F2EFE6]/10 text-[#AEB6AE] hover:border-[#E6C677]/45 hover:text-[#F2D893] transition-colors cursor-pointer"
                >
                  {tag}
                </button>
              ) : (
                <span
                  key={tag}
                  className="text-[10.5px] font-medium px-2 py-0.5 rounded-full bg-[#18211D]/85 border border-[#F2EFE6]/10 text-[#AEB6AE]"
                >
                  {tag}
                </span>
              )
            )}
          </div>
        </div>
      </div>

      {/* Focused Card Actions */}
      <div className="flex items-center gap-1.5 px-4 py-3 border-t border-[#F2EFE6]/8 bg-[#0D1310]/60">
        <SakugaButton
          variant="compact"
          onClick={() => onOpenInterface(site)}
          isActive={!isNsfw && !!site.topPick}
          isNsfw={isNsfw}
          ariaLabel={`Open ${site.name} inside tab`}
        >
          <span className="inline-flex items-center gap-1.5">
            <Browser size={13} weight="bold" aria-hidden="true" />
            <span>Open Tab</span>
          </span>
        </SakugaButton>

        <SakugaButton
          variant="compact"
          href={site.url}
          onClick={() => onVisit?.(site)}
          target="_blank"
          rel="noopener noreferrer"
          ariaLabel={`Visit ${site.name} externally`}
        >
          <span className="inline-flex items-center gap-1">
            <span>Visit</span>
            <ArrowUpRight size={12} weight="bold" aria-hidden="true" />
          </span>
        </SakugaButton>

        <SakugaButton
          variant="compact"
          onClick={handleCopy}
          isActive={copied && !isNsfw}
          isNsfw={copied && isNsfw}
          ariaLabel={`Copy URL for ${site.name}`}
        >
          <span className="inline-flex items-center gap-1">
            {copied ? (
              <Check size={12} weight="bold" aria-hidden="true" />
            ) : (
              <Copy size={12} weight="bold" aria-hidden="true" />
            )}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </span>
        </SakugaButton>
      </div>
    </article>
  );
});
