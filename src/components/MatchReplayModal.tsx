import { useEffect } from 'react';
import { X } from 'lucide-react';
import { getTranslations } from '../game/i18n';
import { checkWinner } from '../game/rules';
import { getDifficultyLabel } from '../game/stats';
import type { Language, MatchRecord } from '../game/types';
import { GameBoard } from './GameBoard';

interface MatchReplayModalProps {
  match: MatchRecord;
  language: Language;
  onClose: () => void;
}

export function MatchReplayModal({ match, language, onClose }: MatchReplayModalProps) {
  const t = getTranslations(language);
  const winResult = checkWinner(match.boardSnapshot);
  const diffLabel = getDifficultyLabel(match.difficulty, language);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const outcomeClass =
    match.outcome === 'win'
      ? 'text-[var(--accent-win)]'
      : match.outcome === 'draw'
        ? 'text-[var(--text-secondary)]'
        : 'text-[var(--accent-loss)]';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[var(--backdrop-scrim)]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="match-replay-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md bg-[var(--bg-surface)] rounded-2xl border border-[var(--border-strong)] shadow-xl p-5 sm:p-6 space-y-4 animate-settle-in">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2
              id="match-replay-title"
              className="font-display text-lg font-bold text-[var(--text-primary)]"
            >
              {t.replayTitle}
            </h2>
            <p className="text-xs text-[var(--text-muted)] flex flex-wrap items-center gap-1.5 mt-0.5">
              <span className={`font-semibold ${outcomeClass}`}>{t.outcomes[match.outcome]}</span>
              <span aria-hidden="true">·</span>
              <span>{diffLabel}</span>
              <span aria-hidden="true">·</span>
              <span>{t.historyMark(match.playerMark)}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                {t.historyMovesSec(match.movesCount, match.durationSec)}
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeBtn}
            className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="w-full max-w-[320px] mx-auto">
          <GameBoard
            board={match.boardSnapshot}
            playerMark={match.playerMark}
            language={language}
            isPlayerTurn={false}
            isAiThinking={false}
            isGameOver={true}
            winResult={winResult}
            lastMoveIndex={null}
            showHints={false}
            cellAnalysis={[]}
            shakeTrigger={0}
            invalidCellIndex={null}
            onCellClick={() => {}}
          />
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full inline-flex items-center justify-center px-4 py-2.5 rounded-xl bg-[var(--cta-bg)] text-[var(--cta-fg)] text-sm font-semibold hover:bg-[var(--cta-hover)] transition-colors cursor-pointer"
        >
          {t.closeBtn}
        </button>
      </div>
    </div>
  );
}
