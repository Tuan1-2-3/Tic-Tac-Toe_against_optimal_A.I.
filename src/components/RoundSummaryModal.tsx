import { useEffect } from 'react';
import {
  ArrowLeftRight,
  Eye,
  Loader2,
  LogOut,
  RotateCcw,
  Scale,
  ShieldAlert,
  Trophy,
  Users,
} from 'lucide-react';
import { getTranslations } from '../game/i18n';
import { getDifficultyLabel } from '../game/stats';
import type {
  GameStats,
  Language,
  Local2PStats,
  MatchRecord,
  OnlineStats,
  PlayMode,
} from '../game/types';

interface RoundSummaryModalProps {
  match: MatchRecord;
  playMode: PlayMode;
  language?: Language;
  stats: GameStats;
  local2PStats: Local2PStats;
  onlineStats?: OnlineStats;
  onlineRoomCode?: string;
  opponentName?: string;
  isBusy?: boolean;
  onPlayAgain: () => void;
  onSwapMarks?: () => void;
  onBackToLobby?: () => void;
  onInspectBoard: () => void;
}

export function RoundSummaryModal({
  match,
  playMode,
  language = 'vi',
  stats,
  local2PStats,
  onlineStats,
  onlineRoomCode,
  opponentName,
  isBusy = false,
  onPlayAgain,
  onSwapMarks,
  onBackToLobby,
  onInspectBoard,
}: RoundSummaryModalProps) {
  const t = getTranslations(language);
  const is2P = playMode === 'local_2p';
  const isOnline = playMode === 'online';
  const isDraw = match.outcome === 'draw';
  const isWin = match.outcome === 'win';
  const diffLabel = getDifficultyLabel(match.difficulty, language);
  const safeOpponent = opponentName?.trim() || (language === 'en' ? 'Opponent' : 'Đối thủ');

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'Enter') {
        const active = document.activeElement;
        if (active instanceof HTMLButtonElement || isBusy) return;
        e.preventDefault();
        onPlayAgain();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onPlayAgain, isBusy]);

  const title = isOnline
    ? isWin
      ? t.onlineYouWon
      : isDraw
        ? t.statusHeadlines.draw
        : t.onlineOpponentWon(safeOpponent)
    : is2P
      ? isDraw
        ? t.statusHeadlines.draw
        : match.winnerMark === 'X'
          ? t.statusHeadlines.p1Win
          : t.statusHeadlines.p2Win
      : isWin
        ? t.statusHeadlines.playerWin
        : isDraw
          ? t.statusHeadlines.draw
          : t.statusHeadlines.aiWin;

  const subtitle = isOnline
    ? isWin
      ? t.modalSubtitles.onlineWin(safeOpponent, match.movesCount)
      : isDraw
        ? t.modalSubtitles.onlineDraw(safeOpponent, match.movesCount)
        : t.modalSubtitles.onlineLoss(safeOpponent, match.movesCount)
    : is2P
      ? isDraw
        ? t.modalSubtitles.p2Draw(match.movesCount)
        : t.modalSubtitles.p2Win(match.winnerMark === 'O' ? 'O' : 'X', match.movesCount)
      : isWin
        ? t.modalSubtitles.playerWin(diffLabel, match.movesCount)
        : isDraw
          ? t.modalSubtitles.draw(diffLabel, match.movesCount)
          : t.modalSubtitles.aiWin(diffLabel);

  const resolvedOnlineStats: OnlineStats = onlineStats ?? { wins: 0, draws: 0, losses: 0 };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[var(--backdrop-scrim)]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="round-summary-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onInspectBoard();
      }}
    >
      <div className="w-full max-w-md bg-[var(--bg-surface)] rounded-2xl border border-[var(--border-strong)] shadow-xl p-6 sm:p-7 space-y-5 animate-settle-in">
        <div className="flex items-start gap-4">
          <div
            className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 border ${
              is2P
                ? isDraw
                  ? 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] border-[var(--border-color)]'
                  : match.winnerMark === 'X'
                    ? 'bg-[var(--mark-x-bg)] text-[var(--mark-x)] border-[var(--mark-x-border)]'
                    : 'bg-[var(--mark-o-bg)] text-[var(--mark-o)] border-[var(--mark-o-border)]'
                : isWin
                  ? 'bg-[var(--accent-win-bg)] text-[var(--accent-win)] border-[var(--accent-win-border)]'
                  : isDraw
                    ? 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] border-[var(--border-color)]'
                    : 'bg-[var(--mark-x-bg)] text-[var(--accent-loss)] border-[var(--accent-loss)]/40'
            }`}
          >
            {is2P ? (
              <Users className="w-6 h-6" aria-hidden="true" />
            ) : isWin ? (
              <Trophy className="w-6 h-6" aria-hidden="true" />
            ) : isDraw ? (
              <Scale className="w-6 h-6" aria-hidden="true" />
            ) : (
              <ShieldAlert className="w-6 h-6" aria-hidden="true" />
            )}
          </div>
          <div className="space-y-1 min-w-0">
            <h2
              id="round-summary-title"
              className="font-display text-2xl font-bold text-[var(--text-primary)] leading-tight break-words"
            >
              {title}
            </h2>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{subtitle}</p>
          </div>
        </div>

        {/* 3 Key Tabular-Nums Summary Tiles */}
        <div className="grid grid-cols-3 gap-2.5">
          <div className="rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-color)] p-3">
            <div className="text-xs text-[var(--text-muted)]">{t.modalMovesTile}</div>
            <div className="mt-0.5 font-mono text-xl font-semibold text-[var(--text-primary)] tabular-nums">
              {match.movesCount}
            </div>
          </div>
          <div className="rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-color)] p-3">
            <div className="text-xs text-[var(--text-muted)]">{t.modalDurationTile}</div>
            <div className="mt-0.5 font-mono text-xl font-semibold text-[var(--text-primary)] tabular-nums">
              {match.durationSec}s
            </div>
          </div>
          {isOnline ? (
            <div className="rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-color)] p-3">
              <div className="text-xs text-[var(--text-muted)]">{t.modalRoomCodeTile}</div>
              <div className="mt-0.5 font-mono text-base sm:text-lg font-semibold text-[var(--text-primary)] tabular-nums truncate">
                {onlineRoomCode || '—'}
              </div>
            </div>
          ) : is2P ? (
            <div className="rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-color)] p-3">
              <div className="text-xs text-[var(--text-muted)]">{t.modalTotalGamesTile}</div>
              <div className="mt-0.5 font-mono text-xl font-semibold text-[var(--text-primary)] tabular-nums">
                {local2PStats.gamesPlayed}
              </div>
            </div>
          ) : (
            <div className="rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-color)] p-3">
              <div className="text-xs text-[var(--text-muted)]">{t.modalUnbeatenStreakTile}</div>
              <div className="mt-0.5 font-mono text-xl font-semibold text-[var(--accent-win)] tabular-nums">
                {stats.unbeatenStreak}
              </div>
            </div>
          )}
        </div>

        {/* Cumulative Record Line */}
        <div className="flex items-center justify-between gap-2 text-xs text-[var(--text-secondary)] px-1 py-2 border-y border-[var(--border-color)]">
          {isOnline ? (
            <>
              <span>{t.settingsOnlineRecord}</span>
              <span className="font-mono font-semibold text-[var(--text-primary)] tabular-nums">
                {t.modalRecordFull(
                  resolvedOnlineStats.wins,
                  resolvedOnlineStats.draws,
                  resolvedOnlineStats.losses
                )}
              </span>
            </>
          ) : is2P ? (
            <>
              <span>{t.modal2PScoreLine}</span>
              <span className="font-sans font-semibold text-[var(--text-primary)]">
                X: <span className="font-mono tabular-nums">{local2PStats.xWins}</span> · {t.drawLabel}:{' '}
                <span className="font-mono tabular-nums">{local2PStats.draws}</span> · O:{' '}
                <span className="font-mono tabular-nums">{local2PStats.oWins}</span>
              </span>
            </>
          ) : (
            <>
              <span>{t.modalOverallRecordLine}</span>
              <span className="font-mono font-semibold text-[var(--text-primary)] tabular-nums">
                {t.modalRecordFull(stats.wins, stats.draws, stats.losses)}
              </span>
            </>
          )}
        </div>

        {/* Primary & Secondary Actions */}
        <div className="space-y-2">
          <button
            type="button"
            data-start="true"
            disabled={isBusy}
            onClick={onPlayAgain}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[var(--cta-bg)] text-[var(--cta-fg)] font-semibold text-sm hover:bg-[var(--cta-hover)] active:scale-[0.98] transition-all duration-150 cursor-pointer whitespace-nowrap disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-surface)]"
          >
            {isBusy ? (
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            ) : (
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
            )}
            <span>{isOnline ? t.onlineRematchBtn : t.modalPlayAgain}</span>
          </button>
          <div className="grid grid-cols-2 gap-2.5">
            {isOnline ? (
              <button
                type="button"
                data-back-lobby="true"
                onClick={onBackToLobby}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-strong)] text-[var(--text-primary)] font-medium text-xs sm:text-sm hover:bg-[var(--bg-surface-hover)] transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring-focus)]"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.onlineBackToLobbyBtn}</span>
              </button>
            ) : (
              <button
                type="button"
                data-swap-marks="true"
                onClick={onSwapMarks}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-strong)] text-[var(--text-primary)] font-medium text-xs sm:text-sm hover:bg-[var(--bg-surface-hover)] transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring-focus)]"
              >
                <ArrowLeftRight className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.modalSwapMarks}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onInspectBoard}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-strong)] text-[var(--text-primary)] font-medium text-xs sm:text-sm hover:bg-[var(--bg-surface-hover)] transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring-focus)]"
            >
              <Eye className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.modalInspectBoard}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
