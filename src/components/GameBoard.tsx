import { useEffect, useState } from 'react';
import { getTranslations } from '../game/i18n';
import { getCellLabel } from '../game/rules';
import type { BoardState, CellAnalysis, Language, PlayerMark, WinResult } from '../game/types';
import { MarkIcon } from './MarkIcon';

interface GameBoardProps {
  board: BoardState;
  playerMark: PlayerMark;
  activeMark?: PlayerMark;
  is2PMode?: boolean;
  language?: Language;
  isPlayerTurn: boolean;
  isAiThinking: boolean;
  isGameOver: boolean;
  winResult: WinResult | null;
  lastMoveIndex: number | null;
  showHints: boolean;
  cellAnalysis: CellAnalysis[];
  shakeTrigger: number;
  invalidCellIndex: number | null;
  onCellClick: (index: number) => void;
}

// SVG line coordinates in a 300x300 viewBox aligned with 3x3 grid centers (accounting for gap-3)
const WIN_LINE_COORDS: Record<number, { x1: number; y1: number; x2: number; y2: number }> = {
  0: { x1: 22, y1: 47, x2: 278, y2: 47 },   // Row 1
  1: { x1: 22, y1: 150, x2: 278, y2: 150 }, // Row 2
  2: { x1: 22, y1: 253, x2: 278, y2: 253 }, // Row 3
  3: { x1: 47, y1: 22, x2: 47, y2: 278 },   // Col 1
  4: { x1: 150, y1: 22, x2: 150, y2: 278 }, // Col 2
  5: { x1: 253, y1: 22, x2: 253, y2: 278 }, // Col 3
  6: { x1: 26, y1: 26, x2: 274, y2: 274 },   // Main diagonal
  7: { x1: 274, y1: 26, x2: 26, y2: 274 },   // Anti diagonal
};

export function GameBoard({
  board,
  playerMark,
  activeMark = playerMark,
  is2PMode = false,
  language = 'vi',
  isPlayerTurn,
  isAiThinking,
  isGameOver,
  winResult,
  lastMoveIndex,
  showHints,
  cellAnalysis,
  shakeTrigger,
  invalidCellIndex,
  onCellClick,
}: GameBoardProps) {
  const t = getTranslations(language);
  const [isShaking, setIsShaking] = useState(false);

  useEffect(() => {
    if (shakeTrigger === 0) return;
    setIsShaking(false);
    let timeoutId: number | null = null;
    const rafId = window.requestAnimationFrame(() => {
      setIsShaking(true);
      timeoutId = window.setTimeout(() => {
        setIsShaking(false);
      }, 270);
    });
    return () => {
      window.cancelAnimationFrame(rafId);
      if (timeoutId !== null) window.clearTimeout(timeoutId);
    };
  }, [shakeTrigger]);

  const analysisMap = new Map<number, CellAnalysis>();
  for (const item of cellAnalysis) {
    analysisMap.set(item.index, item);
  }

  const winningCells = new Set<number>(winResult ? winResult.line : []);
  const winLineCoords = winResult ? WIN_LINE_COORDS[winResult.lineIndex] : null;
  const winStrokeColorClass = is2PMode
    ? winResult?.winner === 'X'
      ? 'text-[var(--mark-x)]'
      : 'text-[var(--mark-o)]'
    : winResult?.winner === playerMark
      ? 'text-[var(--accent-win)]'
      : 'text-[var(--mark-o)]';

  return (
    <div
      data-testid="game-board"
      data-shaking={isShaking ? 'true' : 'false'}
      className={`relative w-full max-w-[420px] mx-auto aspect-square bg-[var(--bg-board)] p-3 sm:p-3.5 rounded-2xl border border-[var(--border-strong)] shadow-sm select-none transition-colors duration-200 ${
        isShaking ? 'animate-board-shake' : ''
      }`}
    >
      <div
        className="grid grid-cols-3 grid-rows-3 gap-2.5 sm:gap-3 w-full h-full"
        role="grid"
        aria-label={t.boardGridAria}
      >
        {board.map((cell, index) => {
          const isOccupied = cell !== null;
          const canPlay = !isOccupied && isPlayerTurn && !isAiThinking && !isGameOver;
          const isWinning = winningCells.has(index);
          const isLastMove = lastMoveIndex === index;
          const hint = showHints && !isOccupied && !isGameOver ? analysisMap.get(index) : undefined;

          const ariaStatus = cell
            ? t.boardCellOccupied(cell)
            : hint
              ? t.boardCellHint(hint.label)
              : t.boardCellEmpty;

          const isInvalidTarget = invalidCellIndex === index;

          return (
            <button
              key={index}
              type="button"
              data-cell-index={index}
              disabled={isGameOver}
              aria-disabled={!canPlay}
              aria-label={t.boardCellAria(index + 1, getCellLabel(index, language), ariaStatus)}
              onClick={() => onCellClick(index)}
              className={`group relative flex items-center justify-center rounded-xl border transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-board)] ${
                isWinning
                  ? is2PMode
                    ? winResult?.winner === 'X'
                      ? 'bg-[var(--mark-x-bg)] border-[var(--mark-x-border)]'
                      : 'bg-[var(--mark-o-bg)] border-[var(--mark-o-border)]'
                    : winResult?.winner === playerMark
                      ? 'bg-[var(--accent-win-bg)] border-[var(--accent-win-border)]'
                      : 'bg-[var(--mark-o-bg)] border-[var(--mark-o-border)]'
                  : isInvalidTarget
                    ? 'bg-[var(--mark-x-bg)] border-[var(--mark-x-border)]'
                    : isOccupied
                      ? 'bg-[var(--bg-surface)] border-[var(--border-color)] cursor-not-allowed'
                      : canPlay
                        ? 'bg-[var(--bg-surface)] border-[var(--border-color)] hover:border-[var(--border-cell-hover)] hover:bg-[var(--bg-surface-hover)] active:scale-[0.97] cursor-pointer'
                        : isAiThinking
                          ? 'bg-[var(--bg-subtle)] border-[var(--border-color)] cursor-wait'
                          : 'bg-[var(--bg-subtle)] border-[var(--border-color)] cursor-default'
              } ${isLastMove && !isWinning && !isInvalidTarget ? 'ring-1 ring-[var(--text-primary)]/20' : ''}`}
            >
              {/* Subtle cell shortcut index in top-left corner */}
              <span
                aria-hidden="true"
                className="absolute top-1.5 left-2 font-mono text-[10px] text-[var(--text-subtle)] tabular-nums"
              >
                {index + 1}
              </span>

              {/* Last move indicator */}
              {isLastMove && isOccupied && !isWinning && (
                <span
                  aria-hidden="true"
                  className="absolute top-2 right-2 text-[10px] font-medium text-[var(--text-muted)]"
                >
                  {t.lastMoveBadge}
                </span>
              )}

              {/* Actual placed mark or hover ghost */}
              {cell !== null ? (
                <MarkIcon mark={cell} size="lg" animate isWinningCell={isWinning} />
              ) : canPlay ? (
                <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-150">
                  <MarkIcon mark={activeMark} size="lg" ghost animate={false} />
                </div>
              ) : null}

              {/* Optimal move analysis hint label (when toggled on) */}
              {hint && (
                <span
                  className={`absolute bottom-1.5 inset-x-1.5 text-center text-[11px] font-mono font-semibold tabular-nums rounded py-0.5 ${
                    hint.isOptimal
                      ? 'bg-[var(--accent-win-bg)] text-[var(--accent-win)]'
                      : hint.verdict === 'draw'
                        ? 'bg-[var(--bg-track)] text-[var(--text-secondary)]'
                        : 'bg-[var(--mark-x-bg)] text-[var(--accent-loss)]'
                  }`}
                >
                  {hint.isOptimal ? `★ ${hint.label}` : hint.label}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Animated SVG Winning Strike Line */}
      {winLineCoords && (
        <svg
          viewBox="0 0 300 300"
          className={`pointer-events-none absolute inset-3 sm:inset-3.5 w-[calc(100%-1.5rem)] sm:w-[calc(100%-1.75rem)] h-[calc(100%-1.5rem)] sm:h-[calc(100%-1.75rem)] ${winStrokeColorClass}`}
          aria-hidden="true"
        >
          <line
            x1={winLineCoords.x1}
            y1={winLineCoords.y1}
            x2={winLineCoords.x2}
            y2={winLineCoords.y2}
            stroke="currentColor"
            strokeWidth="8"
            strokeLinecap="round"
            className="animate-draw-win-line"
          />
        </svg>
      )}
    </div>
  );
}
