import { useEffect, useState } from 'react';
import { Globe, Lock, Play, Swords } from 'lucide-react';
import { getTranslations } from '../game/i18n';
import type { Language, PlayerMark } from '../game/types';
import { MarkIcon } from './MarkIcon';

interface OnlineMatchIntroModalProps {
  roomCode: string;
  publicRoom: boolean;
  playerName: string;
  opponentName: string;
  myMark: PlayerMark;
  language: Language;
  onStart: () => void;
}

const INTRO_SECONDS = 3;

export function OnlineMatchIntroModal({
  roomCode,
  publicRoom,
  playerName,
  opponentName,
  myMark,
  language,
  onStart,
}: OnlineMatchIntroModalProps) {
  const t = getTranslations(language);
  const [secondsLeft, setSecondsLeft] = useState(INTRO_SECONDS);
  const opponentMark: PlayerMark = myMark === 'X' ? 'O' : 'X';
  const iGoFirst = myMark === 'X';

  useEffect(() => {
    const startedAt = Date.now();
    const timer = window.setInterval(() => {
      const elapsedSec = Math.floor((Date.now() - startedAt) / 1000);
      const remaining = Math.max(0, INTRO_SECONDS - elapsedSec);
      setSecondsLeft(remaining);
      if (remaining <= 0) {
        window.clearInterval(timer);
        onStart();
      }
    }, 200);
    return () => window.clearInterval(timer);
  }, [onStart]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') {
        e.preventDefault();
        onStart();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onStart]);

  const xPlayer = myMark === 'X' ? { name: playerName, isMe: true } : { name: opponentName, isMe: false };
  const oPlayer = myMark === 'O' ? { name: playerName, isMe: true } : { name: opponentName, isMe: false };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[var(--backdrop-scrim)]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="online-match-intro-title"
      data-testid="online-match-intro-modal"
      onClick={(e) => {
        if (e.target === e.currentTarget) onStart();
      }}
    >
      <div className="w-full max-w-md bg-[var(--bg-surface)] rounded-2xl border border-[var(--border-strong)] shadow-xl p-6 sm:p-7 space-y-5 animate-settle-in">
        {/* Top room badge */}
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-color)] text-xs font-medium text-[var(--text-secondary)]">
            {publicRoom ? (
              <Globe className="w-3.5 h-3.5 text-[var(--mark-o)]" aria-hidden="true" />
            ) : (
              <Lock className="w-3.5 h-3.5 text-[var(--accent-warn)]" aria-hidden="true" />
            )}
            <span>{publicRoom ? t.onlineRoomPublicTag : t.onlineRoomPrivateTag}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono font-semibold text-[var(--text-primary)]">{roomCode}</span>
          </span>
          <span className="font-mono text-xs font-medium text-[var(--text-muted)] tabular-nums">
            {t.onlineIntroCountdown(Math.max(1, secondsLeft))}
          </span>
        </div>

        {/* Heading */}
        <div className="flex items-start gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-[var(--accent-win-bg)] border border-[var(--accent-win-border)] text-[var(--accent-win)] flex items-center justify-center shrink-0">
            <Swords className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="space-y-1 min-w-0">
            <h2
              id="online-match-intro-title"
              className="font-display text-2xl font-bold text-[var(--text-primary)] leading-tight"
            >
              {t.onlineIntroTitle}
            </h2>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              {iGoFirst
                ? t.onlineIntroYouFirst(myMark)
                : t.onlineIntroOpponentFirst(opponentName, opponentMark, myMark)}
            </p>
          </div>
        </div>

        {/* Versus Matchup Card */}
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2.5 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-color)] p-3.5">
          {/* X player (always moves first) */}
          <div className="flex flex-col items-center text-center gap-2 min-w-0">
            <div className="w-11 h-11 rounded-xl bg-[var(--mark-x-bg)] border border-[var(--mark-x-border)] flex items-center justify-center">
              <MarkIcon mark="X" size="sm" animate={false} />
            </div>
            <div className="w-full min-w-0">
              <div className="text-xs sm:text-sm font-semibold text-[var(--text-primary)] truncate">
                {xPlayer.name}
              </div>
              <div className="text-[11px] text-[var(--text-muted)]">
                {xPlayer.isMe ? t.onlineIntroYouTag : t.onlineIntroOpponentTag} · {t.onlineIntroFirstBadge}
              </div>
            </div>
          </div>

          <div className="font-display text-sm font-bold tracking-wider text-[var(--text-muted)] px-1">
            VS
          </div>

          {/* O player */}
          <div className="flex flex-col items-center text-center gap-2 min-w-0">
            <div className="w-11 h-11 rounded-xl bg-[var(--mark-o-bg)] border border-[var(--mark-o-border)] flex items-center justify-center">
              <MarkIcon mark="O" size="sm" animate={false} />
            </div>
            <div className="w-full min-w-0">
              <div className="text-xs sm:text-sm font-semibold text-[var(--text-primary)] truncate">
                {oPlayer.name}
              </div>
              <div className="text-[11px] text-[var(--text-muted)]">
                {oPlayer.isMe ? t.onlineIntroYouTag : t.onlineIntroOpponentTag} · O
              </div>
            </div>
          </div>
        </div>

        {/* Instant Start Button */}
        <button
          type="button"
          data-start-online-match="true"
          onClick={onStart}
          className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[var(--cta-bg)] text-[var(--cta-fg)] font-semibold text-sm hover:bg-[var(--cta-hover)] active:scale-[0.98] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-surface)]"
        >
          <Play className="w-4 h-4" aria-hidden="true" />
          <span>{t.onlineIntroPlayNowBtn}</span>
        </button>
      </div>
    </div>
  );
}
