import type {
  Difficulty,
  GameStats,
  Language,
  Local2PStats,
  MatchOutcome,
  MatchRecord,
  PlayMode,
  PlayerMark,
  TournamentSessionState,
} from './types';

export const STATS_STORAGE_KEY = 'ttt_ai_stats_v1';
export const PREFS_STORAGE_KEY = 'ttt_ai_prefs_v1';
export const TOURNAMENT_SESSION_KEY = 'ttt_tournament_session_v1';
export const LOCAL_2P_STORAGE_KEY = 'ttt_local_2p_stats_v1';
export const MAX_RECENT_MATCHES = 100;

export function createInitialStats(): GameStats {
  return {
    totalGames: 0,
    wins: 0,
    draws: 0,
    losses: 0,
    currentStreak: 0,
    bestWinStreak: 0,
    unbeatenStreak: 0,
    bestUnbeatenStreak: 0,
    byDifficulty: {
      easy: { wins: 0, draws: 0, losses: 0 },
      medium: { wins: 0, draws: 0, losses: 0 },
      unbeatable: { wins: 0, draws: 0, losses: 0 },
    },
    recentMatches: [],
  };
}

export function recordMatchResult(prev: GameStats, match: MatchRecord): GameStats {
  const isWin = match.outcome === 'win';
  const isDraw = match.outcome === 'draw';
  const isLoss = match.outcome === 'loss';

  const nextCurrentStreak = isWin ? prev.currentStreak + 1 : 0;
  const nextBestWinStreak = Math.max(prev.bestWinStreak, nextCurrentStreak);

  const nextUnbeatenStreak = isLoss ? 0 : prev.unbeatenStreak + 1;
  const nextBestUnbeatenStreak = Math.max(prev.bestUnbeatenStreak, nextUnbeatenStreak);

  const diffStats = prev.byDifficulty[match.difficulty];

  return {
    totalGames: prev.totalGames + 1,
    wins: prev.wins + (isWin ? 1 : 0),
    draws: prev.draws + (isDraw ? 1 : 0),
    losses: prev.losses + (isLoss ? 1 : 0),
    currentStreak: nextCurrentStreak,
    bestWinStreak: nextBestWinStreak,
    unbeatenStreak: nextUnbeatenStreak,
    bestUnbeatenStreak: nextBestUnbeatenStreak,
    byDifficulty: {
      ...prev.byDifficulty,
      [match.difficulty]: {
        wins: diffStats.wins + (isWin ? 1 : 0),
        draws: diffStats.draws + (isDraw ? 1 : 0),
        losses: diffStats.losses + (isLoss ? 1 : 0),
      },
    },
    recentMatches: [match, ...prev.recentMatches].slice(0, MAX_RECENT_MATCHES),
  };
}

export function calculateWinRate(wins: number, totalGames: number): number {
  if (totalGames <= 0) return 0;
  return Math.round((wins / totalGames) * 100);
}

export function calculateUnbeatenRate(wins: number, draws: number, totalGames: number): number {
  if (totalGames <= 0) return 0;
  return Math.round(((wins + draws) / totalGames) * 100);
}

export function getDifficultyLabel(difficulty: Difficulty, language: Language = 'vi'): string {
  if (language === 'en') {
    switch (difficulty) {
      case 'easy':
        return 'Easy';
      case 'medium':
        return 'Medium';
      case 'unbeatable':
        return 'Unbeatable (Minimax)';
    }
  }
  switch (difficulty) {
    case 'easy':
      return 'Dễ';
    case 'medium':
      return 'Trung bình';
    case 'unbeatable':
      return 'Tối đa (Minimax)';
  }
}

export function loadStoredStats(): GameStats {
  if (typeof window === 'undefined') return createInitialStats();
  try {
    const raw = window.localStorage.getItem(STATS_STORAGE_KEY);
    if (!raw) return createInitialStats();
    const parsed = JSON.parse(raw) as Partial<GameStats>;
    if (
      typeof parsed.totalGames !== 'number' ||
      typeof parsed.wins !== 'number' ||
      !parsed.byDifficulty
    ) {
      return createInitialStats();
    }
    return {
      ...createInitialStats(),
      ...parsed,
      byDifficulty: {
        ...createInitialStats().byDifficulty,
        ...parsed.byDifficulty,
      },
      recentMatches: Array.isArray(parsed.recentMatches) ? parsed.recentMatches : [],
    };
  } catch {
    return createInitialStats();
  }
}

export function saveStoredStats(stats: GameStats): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STATS_STORAGE_KEY, JSON.stringify(stats));
  } catch {
    // Ignore storage quota errors
  }
}

export interface TrendPoint {
  index: number;
  label: string;
  outcome: MatchRecord['outcome'];
  outcomeLabel: string;
  difficultyLabel: string;
  movesCount: number;
  wins: number;
  draws: number;
  losses: number;
}

export function buildTrendSeries(
  recentMatches: readonly MatchRecord[],
  limit = 10,
  language: Language = 'vi'
): TrendPoint[] {
  if (recentMatches.length === 0 || limit <= 0) return [];
  // recentMatches is newest-first; take up to `limit` and reverse to chronological order
  const windowMatches = recentMatches.slice(0, limit).reverse();

  let wins = 0;
  let draws = 0;
  let losses = 0;

  return windowMatches.map((match, idx) => {
    if (match.outcome === 'win') wins++;
    else if (match.outcome === 'draw') draws++;
    else losses++;

    const outcomeLabel =
      language === 'en'
        ? match.outcome === 'win'
          ? 'Win'
          : match.outcome === 'draw'
            ? 'Draw'
            : 'Loss'
        : match.outcome === 'win'
          ? 'Thắng'
          : match.outcome === 'draw'
            ? 'Hòa'
            : 'Thua';
    const difficultyLabel =
      language === 'en'
        ? match.difficulty === 'easy'
          ? 'Easy'
          : match.difficulty === 'medium'
            ? 'Medium'
            : 'Max'
        : match.difficulty === 'easy'
          ? 'Dễ'
          : match.difficulty === 'medium'
            ? 'Trung bình'
            : 'Tối đa';

    return {
      index: idx + 1,
      label: `#${idx + 1}`,
      outcome: match.outcome,
      outcomeLabel,
      difficultyLabel,
      movesCount: match.movesCount,
      wins,
      draws,
      losses,
    };
  });
}

export function isValidPlayMode(value: unknown): value is PlayMode {
  return value === 'solo_ai' || value === 'tournament' || value === 'local_2p';
}

function createEmptyTournamentDifficultyStreak() {
  return {
    gamesPlayed: 0,
    wins: 0,
    draws: 0,
    losses: 0,
    winStreak: 0,
    bestWinStreak: 0,
  };
}

export function createTournamentSession(): TournamentSessionState {
  return {
    gamesPlayed: 0,
    wins: 0,
    draws: 0,
    losses: 0,
    winStreak: 0,
    bestWinStreak: 0,
    byDifficulty: {
      easy: createEmptyTournamentDifficultyStreak(),
      medium: createEmptyTournamentDifficultyStreak(),
      unbeatable: createEmptyTournamentDifficultyStreak(),
    },
  };
}

export function getTournamentDifficultyStats(
  session: TournamentSessionState,
  difficulty: Difficulty
) {
  return session.byDifficulty?.[difficulty] ?? createEmptyTournamentDifficultyStreak();
}

export function recordTournamentMatch(
  prev: TournamentSessionState,
  outcome: MatchOutcome,
  difficulty: Difficulty = 'medium'
): TournamentSessionState {
  const nextStreak = outcome === 'win' ? prev.winStreak + 1 : 0;
  const prevByDiff = prev.byDifficulty ?? {
    easy: createEmptyTournamentDifficultyStreak(),
    medium: createEmptyTournamentDifficultyStreak(),
    unbeatable: createEmptyTournamentDifficultyStreak(),
  };
  const diffPrev = prevByDiff[difficulty] ?? createEmptyTournamentDifficultyStreak();
  const nextDiffStreak = outcome === 'win' ? diffPrev.winStreak + 1 : 0;

  return {
    gamesPlayed: prev.gamesPlayed + 1,
    wins: prev.wins + (outcome === 'win' ? 1 : 0),
    draws: prev.draws + (outcome === 'draw' ? 1 : 0),
    losses: prev.losses + (outcome === 'loss' ? 1 : 0),
    winStreak: nextStreak,
    bestWinStreak: Math.max(prev.bestWinStreak, nextStreak),
    byDifficulty: {
      ...prevByDiff,
      [difficulty]: {
        gamesPlayed: diffPrev.gamesPlayed + 1,
        wins: diffPrev.wins + (outcome === 'win' ? 1 : 0),
        draws: diffPrev.draws + (outcome === 'draw' ? 1 : 0),
        losses: diffPrev.losses + (outcome === 'loss' ? 1 : 0),
        winStreak: nextDiffStreak,
        bestWinStreak: Math.max(diffPrev.bestWinStreak, nextDiffStreak),
      },
    },
  };
}

export function loadTournamentSession(): TournamentSessionState {
  if (typeof window === 'undefined') return createTournamentSession();
  try {
    const raw = window.sessionStorage.getItem(TOURNAMENT_SESSION_KEY);
    if (!raw) return createTournamentSession();
    const parsed = JSON.parse(raw) as Partial<TournamentSessionState>;
    if (typeof parsed.winStreak !== 'number' || typeof parsed.gamesPlayed !== 'number') {
      return createTournamentSession();
    }
    const base = createTournamentSession();
    return {
      ...base,
      ...parsed,
      byDifficulty: {
        easy: { ...base.byDifficulty!.easy, ...(parsed.byDifficulty?.easy ?? {}) },
        medium: { ...base.byDifficulty!.medium, ...(parsed.byDifficulty?.medium ?? {}) },
        unbeatable: {
          ...base.byDifficulty!.unbeatable,
          ...(parsed.byDifficulty?.unbeatable ?? {}),
        },
      },
    };
  } catch {
    return createTournamentSession();
  }
}

export function saveTournamentSession(session: TournamentSessionState): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(TOURNAMENT_SESSION_KEY, JSON.stringify(session));
  } catch {
    // Ignore storage errors
  }
}

export function createLocal2PStats(): Local2PStats {
  return {
    gamesPlayed: 0,
    xWins: 0,
    oWins: 0,
    draws: 0,
  };
}

export function loadLocal2PStats(): Local2PStats {
  if (typeof window === 'undefined') return createLocal2PStats();
  try {
    const raw = window.localStorage.getItem(LOCAL_2P_STORAGE_KEY);
    if (!raw) return createLocal2PStats();
    const parsed = JSON.parse(raw) as Partial<Local2PStats>;
    if (
      typeof parsed.gamesPlayed !== 'number' ||
      typeof parsed.xWins !== 'number' ||
      typeof parsed.oWins !== 'number' ||
      typeof parsed.draws !== 'number'
    ) {
      return createLocal2PStats();
    }
    return {
      gamesPlayed: parsed.gamesPlayed,
      xWins: parsed.xWins,
      oWins: parsed.oWins,
      draws: parsed.draws,
    };
  } catch {
    return createLocal2PStats();
  }
}

export function saveLocal2PStats(stats: Local2PStats): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LOCAL_2P_STORAGE_KEY, JSON.stringify(stats));
  } catch {
    // Ignore storage quota errors
  }
}

export function recordLocal2PMatch(
  prev: Local2PStats,
  winner: PlayerMark | null
): Local2PStats {
  return {
    gamesPlayed: prev.gamesPlayed + 1,
    xWins: prev.xWins + (winner === 'X' ? 1 : 0),
    oWins: prev.oWins + (winner === 'O' ? 1 : 0),
    draws: prev.draws + (winner === null ? 1 : 0),
  };
}

export function filterMatchesByDifficulty(
  matches: readonly MatchRecord[],
  filter: Difficulty | 'all'
): MatchRecord[] {
  if (filter === 'all') return [...matches];
  return matches.filter((m) => m.difficulty === filter);
}
