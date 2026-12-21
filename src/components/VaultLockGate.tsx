import { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  CheckCircle,
  LinkSimple,
  LockKey,
  LockKeyOpen,
  Pause,
  Play,
  SealCheck,
  SpeakerHigh,
  SpeakerSlash,
  UserPlus,
} from '@phosphor-icons/react';
import { ANIME_STATS } from '../data/animeIndex';

export interface LockAccount {
  id: string;
  handle: string;
  displayName: string;
  role: string;
  url: string;
  avatar: string;
}

/**
 * Accepts any X/Twitter post URL from @Forhanix (https://x.com/Forhanix/status/...).
 */
export const LOCK_CONFIG = {
  storageKey: 'anime_vault_unlocked_v1',
  progressKey: 'anime_vault_lock_progress_v1',
  requiredAuthor: 'forhanix',
  requiredPostUrl: '',
  requiredStatusId: '',
  fallbackPostHubUrl: 'https://x.com/Forhanix',
  accounts: [
    {
      id: 'forhanix',
      handle: '@Forhanix',
      displayName: 'Forha',
      role: 'Vault Curator',
      url: 'https://x.com/Forhanix',
      avatar: '/forhanix-avatar.jpg',
    },
  ] as LockAccount[],
};

const TEASER_DOMAINS = [
  'miruro.to',
  'kotoplay.to',
  'reanime.cz',
  'sakugabooru.com',
  'nyaa.si',
  'animethemes.moe',
];

function parseXStatus(raw: string): { author: string | null; id: string } | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const match =
    /(?:https?:\/\/)?(?:www\.|mobile\.)?(?:x\.com|twitter\.com)\/([A-Za-z0-9_]+)\/status\/(\d{5,25})/i.exec(
      trimmed
    );
  if (!match) return null;
  return { author: match[1].toLowerCase(), id: match[2] };
}

interface VaultLockGateProps {
  onUnlock: () => void;
  bgMuted: boolean;
  videoPaused: boolean;
  onToggleAudio: () => void;
  onToggleVideo: () => void;
}

export function VaultLockGate({
  onUnlock,
  bgMuted,
  videoPaused,
  onToggleAudio,
  onToggleVideo,
}: VaultLockGateProps) {
  const [followed, setFollowed] = useState<Record<string, boolean>>(() => {
    try {
      const raw = localStorage.getItem(LOCK_CONFIG.progressKey);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });
  const [postUrl, setPostUrl] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [unlocking, setUnlocking] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(LOCK_CONFIG.progressKey, JSON.stringify(followed));
    } catch {
      // ignore storage errors
    }
  }, [followed]);

  const followedCount = LOCK_CONFIG.accounts.filter((a) => !!followed[a.id]).length;
  const allFollowed = followedCount === LOCK_CONFIG.accounts.length;

  const parsed = parseXStatus(postUrl);
  const authorMatches =
    !LOCK_CONFIG.requiredAuthor || parsed?.author === LOCK_CONFIG.requiredAuthor.toLowerCase();
  const linkValid = Boolean(
    parsed &&
      authorMatches &&
      (!LOCK_CONFIG.requiredStatusId || parsed.id === LOCK_CONFIG.requiredStatusId)
  );

  const totalSteps = LOCK_CONFIG.accounts.length + 1;
  const completedSteps = followedCount + (linkValid ? 1 : 0);
  const progressPct = Math.round((completedSteps / totalSteps) * 100);
  const readyToUnlock = allFollowed && linkValid;

  const handleFollowClick = (account: LockAccount) => {
    setErrorMsg('');
    setFollowed((prev) => ({ ...prev, [account.id]: true }));
  };

  const handleLinkChange = (value: string) => {
    setPostUrl(value);
    if (!value.trim()) {
      setErrorMsg('');
      return;
    }
    const nextParsed = parseXStatus(value);
    if (!nextParsed) {
      setErrorMsg('Paste a valid @Forhanix post link (https://x.com/Forhanix/status/...)');
    } else if (
      LOCK_CONFIG.requiredAuthor &&
      nextParsed.author !== LOCK_CONFIG.requiredAuthor.toLowerCase()
    ) {
      setErrorMsg('Link must be a post from @Forhanix (https://x.com/Forhanix/status/...).');
    } else if (LOCK_CONFIG.requiredStatusId && nextParsed.id !== LOCK_CONFIG.requiredStatusId) {
      setErrorMsg('That link doesn’t match the required post — tap Open Post to copy it.');
    } else {
      setErrorMsg('');
    }
  };

  const handleUnlockSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!allFollowed) {
      setErrorMsg('Follow @Forhanix first.');
      return;
    }
    if (!linkValid) {
      setErrorMsg('Paste any post link from @Forhanix (https://x.com/Forhanix/status/...) to unlock.');
      return;
    }

    setErrorMsg('');
    setUnlocking(true);
    try {
      localStorage.setItem(LOCK_CONFIG.storageKey, '1');
    } catch {
      // ignore
    }
    window.setTimeout(() => {
      onUnlock();
    }, 340);
  };

  const openPostHref = LOCK_CONFIG.requiredPostUrl || LOCK_CONFIG.fallbackPostHubUrl;

  return (
    <div
      className={`relative z-20 min-h-[100dvh] w-full flex flex-col justify-between px-4 sm:px-6 py-5 transition-opacity duration-300 ${
        unlocking ? 'opacity-0 scale-[0.985]' : 'opacity-100 scale-100'
      }`}
    >
      {/* Top Floating Brand & Video Controls */}
      <div className="max-w-[1200px] w-full mx-auto flex items-center justify-between gap-3">
        <div className="inline-flex items-center gap-2.5">
          <span className="font-editorial text-[24px] leading-none text-[#F6F3EB]">
            Anime Vault
          </span>
          <span className="font-mono-tech text-[10.5px] px-2.5 py-0.5 rounded-full bg-[#0E1411]/72 border border-[#F2EFE6]/14 text-[#E6C677]">
            {ANIME_STATS.total} rare sites
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleAudio}
            aria-label={bgMuted ? 'Unmute background ambient sound' : 'Mute background sound'}
            title={bgMuted ? 'Unmute ambient sound' : 'Mute sound'}
            className={`inline-flex items-center justify-center w-8 h-8 rounded-full border cursor-pointer transition-colors ${
              !bgMuted
                ? 'bg-[#E6C677]/20 border-[#E6C677]/60 text-[#F2D893]'
                : 'bg-[#0E1411]/75 border-[#F2EFE6]/14 text-[#AEB6AE] hover:text-[#F2EFE6]'
            }`}
          >
            {bgMuted ? <SpeakerSlash size={14} weight="bold" /> : <SpeakerHigh size={14} weight="bold" />}
          </button>

          <button
            type="button"
            onClick={onToggleVideo}
            aria-label={videoPaused ? 'Play background video' : 'Pause background video'}
            title={videoPaused ? 'Play video' : 'Pause video'}
            className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-[#0E1411]/75 border border-[#F2EFE6]/14 text-[#AEB6AE] hover:text-[#F2EFE6] cursor-pointer transition-colors"
          >
            {videoPaused ? <Play size={13} weight="fill" /> : <Pause size={13} weight="fill" />}
          </button>
        </div>
      </div>

      {/* Center Frosted Pine-Glass Access Gate */}
      <div className="w-full max-w-[600px] mx-auto my-6">
        <div className="relative rounded-[22px] overflow-hidden bg-[#0E1512]/82 backdrop-blur-2xl border border-[#F2EFE6]/15 shadow-[0_30px_90px_rgba(0,0,0,0.62)]">
          {/* Animated Top Golden Progress Line */}
          <div className="h-[3px] w-full bg-[#F2EFE6]/8 overflow-hidden">
            <div
              className="h-full transition-all duration-500 ease-out"
              style={{
                width: `${progressPct}%`,
                background: readyToUnlock
                  ? 'linear-gradient(90deg, #E6C677, #7ED493)'
                  : 'linear-gradient(90deg, #C8A554, #F2D893)',
              }}
            />
          </div>

          <form onSubmit={handleUnlockSubmit} className="p-6 sm:p-8">
            {/* Gate Badge + Step Counter */}
            <div className="flex items-center justify-between gap-3 mb-5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#151F1A]/90 border border-[#F2EFE6]/12">
                {readyToUnlock ? (
                  <LockKeyOpen size={13} weight="fill" className="text-[#7ED493]" />
                ) : (
                  <LockKey size={13} weight="fill" className="text-[#E6C677]" />
                )}
                <span className="font-mono-tech text-[10.5px] uppercase tracking-[0.06em] text-[#E8E4D8]">
                  {readyToUnlock ? 'Access Ready' : 'Vault Access Gate'}
                </span>
              </div>

              <span
                className={`font-mono-tech text-[11px] font-medium px-2.5 py-1 rounded-full border transition-colors ${
                  readyToUnlock
                    ? 'bg-[#7ED493]/14 border-[#7ED493]/40 text-[#9BE6AE]'
                    : 'bg-[#151F1A]/90 border-[#F2EFE6]/12 text-[#E6C677]'
                }`}
              >
                {completedSteps} / {totalSteps} {readyToUnlock ? 'Ready' : 'Steps'}
              </span>
            </div>

            {/* Editorial Title */}
            <h1 className="font-editorial text-[40px] sm:text-[46px] font-normal tracking-[-0.02em] leading-[1.02] text-[#F6F3EB] m-0">
              Unlock the{' '}
              <span className="italic text-[#E6C677]">rare anime desk</span>
            </h1>

            <p className="text-[13.5px] sm:text-[14px] leading-[1.58] text-[#B4BCB4] mt-2.5 mb-6">
              Follow @Forhanix and paste the X post link below to open all{' '}
              <span className="text-[#F2EFE6] font-medium">{ANIME_STATS.total}</span> live,
              paywall-free anime interfaces.
            </p>

            {/* STEP 01 — FOLLOW CURATOR */}
            <div className="mb-5">
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <span className="font-mono-tech text-[10.5px] uppercase tracking-[0.08em] text-[#9BA59D]">
                  Step 01 · Follow @Forhanix
                </span>
                <span
                  className={`font-mono-tech text-[10.5px] ${
                    allFollowed ? 'text-[#7ED493]' : 'text-[#768078]'
                  }`}
                >
                  {followedCount}/{LOCK_CONFIG.accounts.length} followed
                </span>
              </div>

              <div className="grid grid-cols-1 gap-2.5">
                {LOCK_CONFIG.accounts.map((acc) => {
                  const isDone = !!followed[acc.id];
                  return (
                    <a
                      key={acc.id}
                      href={acc.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => handleFollowClick(acc)}
                      className={`group flex items-center justify-between gap-2.5 p-3 rounded-[14px] border no-underline transition-all duration-200 ${
                        isDone
                          ? 'bg-[#17241D]/90 border-[#7ED493]/45 shadow-[0_0_0_1px_rgba(126,212,147,0.12)]'
                          : 'bg-[#131B17]/88 border-[#F2EFE6]/12 hover:border-[#E6C677]/55 hover:bg-[#19231E]'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <img
                          src={acc.avatar}
                          alt={acc.handle}
                          width={36}
                          height={36}
                          className={`w-[36px] h-[36px] rounded-full object-cover shrink-0 border transition-colors ${
                            isDone ? 'border-[#7ED493]/60' : 'border-[#F2EFE6]/20'
                          }`}
                        />
                        <div className="min-w-0">
                          <div className="flex items-center gap-1">
                            <span className="text-[12.5px] font-semibold text-[#F2EFE6] whitespace-nowrap">
                              {acc.handle}
                            </span>
                            <SealCheck
                              size={13}
                              weight="fill"
                              className="text-[#E6C677] shrink-0"
                              aria-hidden="true"
                            />
                          </div>
                          <div className="text-[11px] text-[#8E9890] truncate">{acc.role}</div>
                        </div>
                      </div>

                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold shrink-0 transition-colors ${
                          isDone
                            ? 'bg-[#7ED493]/18 text-[#9BE6AE] border border-[#7ED493]/35'
                            : 'bg-[#E6C677] text-[#0E1311] group-hover:bg-[#F2D893]'
                        }`}
                      >
                        {isDone ? (
                          <>
                            <Check size={11} weight="bold" />
                            <span>Done</span>
                          </>
                        ) : (
                          <>
                            <UserPlus size={11} weight="bold" />
                            <span>Follow</span>
                          </>
                        )}
                      </span>
                    </a>
                  );
                })}
              </div>
            </div>

            {/* STEP 02 — PASTE X POST LINK */}
            <div className="mb-5">
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <span className="font-mono-tech text-[10.5px] uppercase tracking-[0.08em] text-[#9BA59D]">
                  Step 02 · Paste Post Link
                </span>

                <a
                  href={openPostHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#18221D] hover:bg-[#223029] border border-[#E6C677]/35 hover:border-[#E6C677]/70 text-[11px] font-semibold text-[#F2D893] no-underline transition-colors"
                >
                  <span>Open Post</span>
                  <ArrowUpRight size={11} weight="bold" />
                </a>
              </div>

              <div className="relative flex items-center">
                <LinkSimple
                  size={15}
                  weight="bold"
                  className={`absolute left-3.5 pointer-events-none transition-colors ${
                    linkValid ? 'text-[#7ED493]' : 'text-[#8E9890]'
                  }`}
                />
                <input
                  id="vault-post-link"
                  type="url"
                  value={postUrl}
                  onChange={(e) => handleLinkChange(e.target.value)}
                  placeholder="https://x.com/Forhanix/status/..."
                  aria-label="Paste X post link to unlock Anime Vault"
                  className={`w-full rounded-[13px] pl-10 pr-10 py-3 text-[13.5px] font-mono-tech bg-[#0B100E]/88 text-[#F2EFE6] placeholder:text-[#667068] border focus:outline-none transition-colors ${
                    linkValid
                      ? 'border-[#7ED493]/55 focus:border-[#7ED493]'
                      : errorMsg
                        ? 'border-[#E58080]/60 focus:border-[#E58080]'
                        : 'border-[#F2EFE6]/14 focus:border-[#E6C677]/65'
                  }`}
                />
                {linkValid && (
                  <CheckCircle
                    size={17}
                    weight="fill"
                    className="absolute right-3.5 text-[#7ED493] pointer-events-none"
                    aria-hidden="true"
                  />
                )}
              </div>

              {errorMsg ? (
                <p className="text-[12px] text-[#F3A6A6] mt-2 mb-0">{errorMsg}</p>
              ) : linkValid ? (
                <p className="text-[12px] text-[#9BE6AE] mt-2 mb-0">
                  Post link verified — ready to enter the vault.
                </p>
              ) : (
                <p className="text-[11.5px] text-[#7E8880] mt-2 mb-0">
                  Tap <span className="text-[#C8CFC8]">Open Post</span>, copy the post link, and
                  paste it above.
                </p>
              )}
            </div>

            {/* UNLOCK CTA BUTTON */}
            <button
              type="submit"
              disabled={!readyToUnlock || unlocking}
              className={`w-full py-3.5 px-5 rounded-[14px] font-semibold text-[14.5px] tracking-[-0.01em] border flex items-center justify-center gap-2 transition-all duration-200 ${
                readyToUnlock
                  ? 'bg-[#E6C677] hover:bg-[#F2D893] text-[#0E1311] border-[#F2D893] shadow-[0_10px_30px_rgba(230,198,119,0.3)] cursor-pointer active:scale-[0.985]'
                  : 'bg-[#151E19]/90 text-[#859088] border-[#F2EFE6]/10 cursor-not-allowed'
              }`}
            >
              {readyToUnlock ? (
                <>
                  <LockKeyOpen size={17} weight="bold" />
                  <span>Enter Anime Vault ({ANIME_STATS.total} Live Sites)</span>
                  <ArrowUpRight size={15} weight="bold" />
                </>
              ) : (
                <>
                  <LockKey size={16} weight="bold" />
                  <span>
                    {totalSteps - completedSteps === 1
                      ? 'Complete 1 remaining step to unlock'
                      : `Complete ${totalSteps - completedSteps} steps to unlock`}
                  </span>
                </>
              )}
            </button>

            {/* Inside Preview Teaser Strip */}
            <div className="mt-5 pt-4 border-t border-[#F2EFE6]/10 flex flex-wrap items-center justify-center gap-1.5">
              {TEASER_DOMAINS.map((domain) => (
                <span
                  key={domain}
                  className="font-mono-tech text-[10px] px-2 py-0.5 rounded-full bg-[#131B17]/80 border border-[#F2EFE6]/8 text-[#8A948C]"
                >
                  {domain}
                </span>
              ))}
              <span className="font-mono-tech text-[10px] px-2 py-0.5 rounded-full bg-[#E6C677]/12 border border-[#E6C677]/25 text-[#E6C677]">
                +{ANIME_STATS.total - TEASER_DOMAINS.length} more
              </span>
            </div>
          </form>
        </div>
      </div>

      {/* Subtle Bottom Footer Note */}
      <div className="max-w-[1200px] w-full mx-auto text-center font-mono-tech text-[11px] text-[#8E9890]/85">
        Curated by @Forhanix · Zero paid streams · 100% live-verified
      </div>
    </div>
  );
}
