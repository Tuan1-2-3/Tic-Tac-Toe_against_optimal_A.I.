import { useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  Bot,
  Eye,
  Globe,
  RotateCcw,
  Trash2,
  Users,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import { getTranslations } from '../game/i18n';
import {
  calculateUnbeatenRate,
  calculateWinRate,
  filterMatchesByDifficulty,
  getDifficultyLabel,
} from '../game/stats';
import type {
  Difficulty,
  GameStats,
  Language,
  Local2PStats,
  MatchOutcome,
  MatchRecord,
  OnlineStats,
  PlayMode,
  PlayerMark,
} from '../game/types';
import { TrendChart } from './TrendChart';

interface StatsPanelProps {
  playMode: PlayMode;
  difficulty: Difficulty;
  playerMark: PlayerMark;
  firstTurn2P: PlayerMark;
  language?: Language;
  stats: GameStats;
  local2PStats: Local2PStats;
  onlineUser?: User | null;
  onlineStats?: OnlineStats;
  onChangePlayMode: (mode: PlayMode) => void;
  onChangeDifficulty: (difficulty: Difficulty) => void;
  onChangePlayerMark: (mark: PlayerMark) => void;
  onChangeFirstTurn2P: (mark: PlayerMark) => void;
  onOpenSettings: () => void;
  onResetLocal2P: () => void;
  onResetStats: () => void;
  onReplayMatch: (match: MatchRecord) => void;
}

const PLAY_MODE_IDS: readonly PlayMode[] = ['solo_ai', 'online', 'local_2p'];
const DIFFICULTY_IDS: readonly Difficulty[] = ['easy', 'medium', 'unbeatable'];

function getOutcomeClass(outcome: MatchOutcome): string {
  switch (outcome) {
    case 'win':
      return 'text-[var(--accent-win)] font-semibold';
    case 'draw':
      return 'text-[var(--text-secondary)] font-semibold';
    case 'loss':
      return 'text-[var(--accent-loss)] font-semibold';
  }
}

export function StatsPanel({
  playMode,
  difficulty,
  playerMark,
  firstTurn2P,
  language = 'vi',
  stats,
  local2PStats,
  onlineUser = null,
  onlineStats = { wins: 0, draws: 0, losses: 0 },
  onChangePlayMode,
  onChangeDifficulty,
  onChangePlayerMark,
  onChangeFirstTurn2P,
  onOpenSettings,
  onResetLocal2P,
  onResetStats,
  onReplayMatch,
}: StatsPanelProps) {
  const t = getTranslations(language);
  const [confirmingReset, setConfirmingReset] = useState(false);
  const [difficultyFilter, setDifficultyFilter] = useState<Difficulty | 'all'>('all');

  useEffect(() => {
    if (playMode !== 'solo_ai') {
      setConfirmingReset(false);
    }
  }, [playMode]);

  const filteredMatches = useMemo(
    () => filterMatchesByDifficulty(stats.recentMatches, difficultyFilter),
    [stats.recentMatches, difficultyFilter]
  );

  const winRate = calculateWinRate(stats.wins, stats.totalGames);
  const unbeatenRate = calculateUnbeatenRate(stats.wins, stats.draws, stats.totalGames);

  const handleResetClick = () => {
    if (!confirmingReset) {
      setConfirmingReset(true);
      return;
    }
    onResetStats();
    setConfirmingReset(false);
  };

  return (
    <aside
      aria-label={t.statsAsideAria}
      className="bg-[var(--bg-surface)] rounded-2xl border border-[var(--border-color)] shadow-sm p-4 sm:p-5 flex flex-col gap-4 transition-colors duration-200"
    >
      {/* Play Mode & Match Options */}
      <div className="space-y-3">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[var(--text-secondary)]">
              {t.selectPlayMode}
            </span>
            <span className="text-xs text-[var(--text-muted)]">
              {t.playModeSubtitle[playMode]}
            </span>
          </div>
          <div
            className="grid grid-cols-3 gap-1 p-1 bg-[var(--bg-track)] rounded-xl"
            role="group"
            aria-label={t.selectPlayMode}
          >
            {PLAY_MODE_IDS.map((modeId) => {
              const active = playMode === modeId;
              const opt = t.playModes[modeId];
              return (
                <button
                  key={modeId}
                  type="button"
                  data-mode-option={modeId}
                  aria-label={opt.ariaLabel}
                  aria-pressed={active}
                  onClick={() => onChangePlayMode(modeId)}
                  className={`flex items-center justify-center gap-1 py-2 px-2 text-xs sm:text-sm font-medium rounded-lg transition-all duration-150 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring-focus)] ${
                    active
                      ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm font-semibold'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {modeId === 'solo_ai' && (
                    <Bot className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  )}
                  {modeId === 'online' && (
                    <Globe className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  )}
                  {modeId === 'local_2p' && (
                    <Users className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  )}
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {playMode === 'online' ? (
          <div
            data-testid="online-panel"
            className="rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-color)] p-4 space-y-3"
          >
            <div className="flex items-start gap-2.5">
              <Globe className="w-4 h-4 text-[var(--mark-o)] shrink-0 mt-0.5" aria-hidden="true" />
              <div className="space-y-1">
                <div className="text-sm font-semibold text-[var(--text-primary)]">
                  {onlineUser ? onlineUser.displayName || onlineUser.email : t.onlineLobbyTitle}
                </div>
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                  {onlineUser ? t.authSyncedBadge : t.authNotSignedInDesc}
                </p>
              </div>
            </div>
            <div className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-color)] px-3 py-2 flex items-center justify-between text-xs">
              <span className="text-[var(--text-muted)]">{t.settingsOnlineRecord}</span>
              <span className="font-mono font-semibold text-[var(--text-primary)] tabular-nums">
                {t.wdlShort(onlineStats.wins, onlineStats.draws, onlineStats.losses)}
              </span>
            </div>
            <button
              type="button"
              onClick={onOpenSettings}
              className="w-full py-2 px-3 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-strong)] text-[var(--text-primary)] text-xs font-semibold hover:bg-[var(--bg-surface-hover)] transition-colors cursor-pointer"
            >
              {t.settingsBtn}
            </button>
          </div>
        ) : playMode === 'local_2p' ? (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[var(--text-secondary)]">
                {t.openingMark2P}
              </span>
              <span className="text-xs text-[var(--text-muted)]">
                {firstTurn2P === 'X' ? t.p1First : t.p2First}
              </span>
            </div>
            <div
              className="grid grid-cols-2 gap-1 p-1 bg-[var(--bg-track)] rounded-xl"
              role="group"
              aria-label={t.openingMark2P}
            >
              <button
                type="button"
                aria-pressed={firstTurn2P === 'X'}
                onClick={() => onChangeFirstTurn2P('X')}
                className={`py-2 px-3 text-xs sm:text-sm font-medium rounded-lg transition-all duration-150 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring-focus)] ${
                  firstTurn2P === 'X'
                    ? 'bg-[var(--bg-surface)] text-[var(--mark-x)] shadow-sm font-semibold'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                {t.p1MarkLabel}
              </button>
              <button
                type="button"
                aria-pressed={firstTurn2P === 'O'}
                onClick={() => onChangeFirstTurn2P('O')}
                className={`py-2 px-3 text-xs sm:text-sm font-medium rounded-lg transition-all duration-150 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring-focus)] ${
                  firstTurn2P === 'O'
                    ? 'bg-[var(--bg-surface)] text-[var(--mark-o)] shadow-sm font-semibold'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                {t.p2MarkLabel}
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[var(--text-secondary)]">
                  {t.aiLevelLabel}
                </span>
                <span className="text-xs text-[var(--text-muted)]">
                  {getDifficultyLabel(difficulty, language)}
                </span>
              </div>
              <div
                className="grid grid-cols-3 gap-1 p-1 bg-[var(--bg-track)] rounded-xl"
                role="group"
                aria-label={t.aiLevelLabel}
              >
                {DIFFICULTY_IDS.map((diffId) => {
                  const active = difficulty === diffId;
                  return (
                    <button
                      key={diffId}
                      type="button"
                      aria-pressed={active}
                      onClick={() => onChangeDifficulty(diffId)}
                      className={`py-2 px-2 text-xs sm:text-sm font-medium rounded-lg transition-all duration-150 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring-focus)] ${
                        active
                          ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm font-semibold'
                          : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {t.difficulties[diffId].label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[var(--text-secondary)]">
                  {t.yourMarkLabel}
                </span>
                <span className="text-xs text-[var(--text-muted)]">
                  {playerMark === 'X' ? t.markXSub : t.markOSub}
                </span>
              </div>
              <div
                className="grid grid-cols-2 gap-1 p-1 bg-[var(--bg-track)] rounded-xl"
                role="group"
                aria-label={t.yourMarkLabel}
              >
                <button
                  type="button"
                  aria-pressed={playerMark === 'X'}
                  onClick={() => onChangePlayerMark('X')}
                  className={`py-2 px-3 text-xs sm:text-sm font-medium rounded-lg transition-all duration-150 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring-focus)] ${
                    playerMark === 'X'
                      ? 'bg-[var(--bg-surface)] text-[var(--mark-x)] shadow-sm font-semibold'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {t.xFirstShort}
                </button>
                <button
                  type="button"
                  aria-pressed={playerMark === 'O'}
                  onClick={() => onChangePlayerMark('O')}
                  className={`py-2 px-3 text-xs sm:text-sm font-medium rounded-lg transition-all duration-150 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring-focus)] ${
                    playerMark === 'O'
                      ? 'bg-[var(--bg-surface)] text-[var(--mark-o)] shadow-sm font-semibold'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {t.oSecondShort}
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      <hr className="border-[var(--border-color)]" />

      {playMode === 'local_2p' ? (
        /* Local 2-Player Scoreboard */
        <div className="space-y-3.5" data-testid="local-2p-scoreboard">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[var(--text-primary)] flex items-center gap-2">
              <Users className="w-4 h-4 text-[var(--text-secondary)]" aria-hidden="true" />
              {t.p2ScoreboardTitle}
            </h2>
            <div className="flex items-center gap-3">
              <span className="font-mono text-xs text-[var(--text-muted)] tabular-nums">
                {t.formatGamesCount(local2PStats.gamesPlayed)}
              </span>
              {local2PStats.gamesPlayed > 0 && (
                <button
                  type="button"
                  onClick={onResetLocal2P}
                  className="text-xs font-medium text-[var(--text-muted)] hover:text-[var(--accent-loss)] cursor-pointer whitespace-nowrap"
                >
                  {t.resetBtn}
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <div className="rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-color)] px-3 py-2.5">
              <div className="text-xs text-[var(--text-secondary)]">{t.p1ScoreLabel}</div>
              <div
                data-testid="p2-x-wins"
                className="mt-0.5 font-mono text-2xl font-semibold text-[var(--mark-x)] tabular-nums"
              >
                {local2PStats.xWins}
              </div>
            </div>
            <div className="rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-color)] px-3 py-2.5">
              <div className="text-xs text-[var(--text-secondary)]">{t.drawLabel}</div>
              <div
                data-testid="p2-draws"
                className="mt-0.5 font-mono text-2xl font-semibold text-[var(--text-primary)] tabular-nums"
              >
                {local2PStats.draws}
              </div>
            </div>
            <div className="rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-color)] px-3 py-2.5">
              <div className="text-xs text-[var(--text-secondary)]">{t.p2ScoreLabel}</div>
              <div
                data-testid="p2-o-wins"
                className="mt-0.5 font-mono text-2xl font-semibold text-[var(--mark-o)] tabular-nums"
              >
                {local2PStats.oWins}
              </div>
            </div>
          </div>

          <p className="text-xs text-[var(--text-muted)] leading-relaxed">
            {t.p2StatsPreservedNote}
          </p>
        </div>
      ) : (
        /* AI Cumulative Statistics + Filter + Chart + History */
        <>
          <div className="space-y-3.5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-[var(--text-primary)] flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-[var(--text-secondary)]" aria-hidden="true" />
                {t.matchStatsTitle}
              </h2>
              <span className="font-mono text-xs text-[var(--text-muted)] tabular-nums">
                {t.totalGamesLabel(stats.totalGames)}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div className="rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-color)] px-3 py-2.5">
                <div className="text-xs text-[var(--text-secondary)]">{t.youWonLabel}</div>
                <div
                  data-testid="stat-wins"
                  className="mt-0.5 font-mono text-2xl font-semibold text-[var(--accent-win)] tabular-nums"
                >
                  {stats.wins}
                </div>
              </div>
              <div className="rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-color)] px-3 py-2.5">
                <div className="text-xs text-[var(--text-secondary)]">{t.drawLabel}</div>
                <div
                  data-testid="stat-draws"
                  className="mt-0.5 font-mono text-2xl font-semibold text-[var(--text-primary)] tabular-nums"
                >
                  {stats.draws}
                </div>
              </div>
              <div className="rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-color)] px-3 py-2.5">
                <div className="text-xs text-[var(--text-secondary)]">{t.aiWonLabel}</div>
                <div
                  data-testid="stat-losses"
                  className="mt-0.5 font-mono text-2xl font-semibold text-[var(--accent-loss)] tabular-nums"
                >
                  {stats.losses}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs pt-1">
              <div className="flex items-center justify-between py-1 border-b border-[var(--border-color)]">
                <span className="text-[var(--text-muted)]">{t.winRateLabel}</span>
                <span className="font-mono font-semibold text-[var(--text-primary)] tabular-nums">
                  {winRate}%
                </span>
              </div>
              <div className="flex items-center justify-between py-1 border-b border-[var(--border-color)]">
                <span className="text-[var(--text-muted)]">{t.unbeatenRateLabel}</span>
                <span className="font-mono font-semibold text-[var(--text-primary)] tabular-nums">
                  {unbeatenRate}%
                </span>
              </div>
              <div className="flex items-center justify-between py-1 border-b border-[var(--border-color)]">
                <span className="text-[var(--text-muted)]">{t.winStreakLabel}</span>
                <span className="font-sans font-semibold text-[var(--text-primary)]">
                  <span className="font-mono tabular-nums">{stats.currentStreak}</span>{' '}
                  <span className="font-normal text-[var(--text-muted)]">
                    ({t.bestPrefix}{' '}
                    <span className="font-mono tabular-nums font-semibold text-[var(--text-primary)]">
                      {stats.bestWinStreak}
                    </span>
                    )
                  </span>
                </span>
              </div>
              <div className="flex items-center justify-between py-1 border-b border-[var(--border-color)]">
                <span className="text-[var(--text-muted)]">{t.unbeatenStreakLabel}</span>
                <span className="font-sans font-semibold text-[var(--text-primary)]">
                  <span className="font-mono tabular-nums">{stats.unbeatenStreak}</span>{' '}
                  <span className="font-normal text-[var(--text-muted)]">
                    ({t.bestPrefix}{' '}
                    <span className="font-mono tabular-nums font-semibold text-[var(--text-primary)]">
                      {stats.bestUnbeatenStreak}
                    </span>
                    )
                  </span>
                </span>
              </div>
            </div>

            <div className="space-y-1.5 pt-1">
              <div className="text-xs font-medium text-[var(--text-secondary)]">
                {t.byDifficultyTitle}
              </div>
              <div className="space-y-1 text-xs">
                {DIFFICULTY_IDS.map((lvl) => {
                  const row = stats.byDifficulty[lvl];
                  const total = row.wins + row.draws + row.losses;
                  return (
                    <div
                      key={lvl}
                      className="flex items-center justify-between py-1 text-[var(--text-secondary)]"
                    >
                      <span
                        className={
                          difficulty === lvl ? 'font-semibold text-[var(--text-primary)]' : ''
                        }
                      >
                        {t.difficulties[lvl].fullLabel}
                      </span>
                      <span
                        className={
                          total === 0
                            ? 'font-sans text-[var(--text-subtle)]'
                            : 'font-mono tabular-nums font-medium text-[var(--text-primary)]'
                        }
                      >
                        {total === 0
                          ? t.noGamesPlayed
                          : t.wdlShort(row.wins, row.draws, row.losses)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <hr className="border-[var(--border-color)]" />

          {/* Difficulty Filter for Trend Chart & Match History */}
          {stats.recentMatches.length > 0 && (
            <div
              className="grid grid-cols-4 gap-1 p-1 bg-[var(--bg-track)] rounded-xl"
              role="group"
              aria-label={t.byDifficultyTitle}
            >
              {(['all', 'easy', 'medium', 'unbeatable'] as const).map((filterId) => {
                const active = difficultyFilter === filterId;
                const label =
                  filterId === 'all' ? t.filterAll : t.difficulties[filterId].shortLabel;
                return (
                  <button
                    key={filterId}
                    type="button"
                    data-history-filter={filterId}
                    aria-pressed={active}
                    onClick={() => setDifficultyFilter(filterId)}
                    className={`py-1.5 px-1.5 text-[11px] font-medium rounded-lg transition-all duration-150 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring-focus)] ${
                      active
                        ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm font-semibold'
                        : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          )}

          {/* Win/Loss/Draw Trend Chart (Last 10 Games) */}
          <TrendChart recentMatches={filteredMatches} language={language} />

          <hr className="border-[var(--border-color)]" />

          {/* Recent Match History */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold text-[var(--text-secondary)]">
                {t.recentHistoryTitle}
              </h3>
              {stats.totalGames > 0 && (
                <div className="flex items-center gap-2">
                  {confirmingReset && (
                    <button
                      type="button"
                      onClick={() => setConfirmingReset(false)}
                      className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer whitespace-nowrap"
                    >
                      {t.cancelBtn}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleResetClick}
                    className={`inline-flex items-center gap-1 text-xs font-medium cursor-pointer whitespace-nowrap transition-colors ${
                      confirmingReset
                        ? 'text-[var(--accent-loss)] font-semibold'
                        : 'text-[var(--text-muted)] hover:text-[var(--accent-loss)]'
                    }`}
                  >
                    {confirmingReset ? (
                      <>
                        <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                        {t.confirmClearBtn}
                      </>
                    ) : (
                      <>
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        {t.clearStatsBtn}
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>

            {stats.recentMatches.length === 0 ? (
              <p className="text-xs text-[var(--text-subtle)] py-2">{t.emptyHistoryMsg}</p>
            ) : filteredMatches.length === 0 ? (
              <p className="text-xs text-[var(--text-subtle)] py-2">{t.filterEmptyMsg}</p>
            ) : (
              <div className="space-y-1.5">
                <p className="text-[11px] text-[var(--text-subtle)]">{t.replayHint}</p>
                <ul
                  className="space-y-1.5 max-h-48 overflow-y-auto pr-1"
                  aria-label={t.recentHistoryTitle}
                >
                  {filteredMatches.slice(0, 12).map((match) => {
                    return (
                      <li key={match.id}>
                        <button
                          type="button"
                          onClick={() => onReplayMatch(match)}
                          aria-label={`${t.outcomes[match.outcome]} · ${t.difficulties[match.difficulty].shortLabel} · ${t.replayAria}`}
                          className="w-full flex items-center justify-between gap-2 py-1.5 px-2.5 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-color)] hover:border-[var(--border-cell-hover)] hover:bg-[var(--bg-surface-hover)] text-xs transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring-focus)]"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span className={getOutcomeClass(match.outcome)}>
                              {t.outcomes[match.outcome]}
                            </span>
                            <span aria-hidden="true" className="text-[var(--text-subtle)]">
                              ·
                            </span>
                            <span className="text-[var(--text-secondary)] truncate">
                              {t.difficulties[match.difficulty].shortLabel}
                            </span>
                            <span aria-hidden="true" className="text-[var(--text-subtle)]">
                              ·
                            </span>
                            <span className="text-[var(--text-muted)]">
                              {t.historyMark(match.playerMark)}
                            </span>
                          </div>
                          <span className="inline-flex items-center gap-1.5 font-mono text-[var(--text-muted)] tabular-nums shrink-0">
                            {t.historyMovesSec(match.movesCount, match.durationSec)}
                            <Eye className="w-3 h-3 text-[var(--text-subtle)]" aria-hidden="true" />
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </div>
        </>
      )}
    </aside>
  );
}
