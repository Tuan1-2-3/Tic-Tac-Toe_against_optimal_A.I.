export type PlayerMark = 'X' | 'O';
export type CellValue = PlayerMark | null;
export type BoardState = readonly CellValue[];

export type Difficulty = 'easy' | 'medium' | 'unbeatable';
export type BoardTheme = 'classic' | 'ocean' | 'dark';
export type PlayMode = 'solo_ai' | 'tournament' | 'local_2p';
export type Language = 'vi' | 'en';
export type GameScreenState = 'title' | 'playing' | 'round_summary';
export type MatchOutcome = 'win' | 'loss' | 'draw';

export interface TournamentDifficultyStreak {
  gamesPlayed: number;
  wins: number;
  draws: number;
  losses: number;
  winStreak: number;
  bestWinStreak: number;
}

export interface TournamentSessionState {
  gamesPlayed: number;
  wins: number;
  draws: number;
  losses: number;
  winStreak: number;
  bestWinStreak: number;
  byDifficulty?: Record<Difficulty, TournamentDifficultyStreak>;
}

export interface Local2PStats {
  gamesPlayed: number;
  xWins: number;
  oWins: number;
  draws: number;
}

export interface WinResult {
  winner: PlayerMark;
  line: readonly [number, number, number];
  lineIndex: number;
}

export interface AiMoveDecision {
  index: number;
  score: number;
  nodesEvaluated: number;
  computeTimeMs: number;
  reason: string;
  outcomeForecast: 'win' | 'draw' | 'loss';
  boardBefore: BoardState;
  aiMark: PlayerMark;
  difficulty: Difficulty;
}

export interface CellAnalysis {
  index: number;
  score: number;
  verdict: 'win' | 'draw' | 'loss';
  label: string;
  isOptimal: boolean;
}

export interface DifficultyStats {
  wins: number;
  draws: number;
  losses: number;
}

export interface MatchRecord {
  id: string;
  mode?: PlayMode;
  outcome: MatchOutcome;
  winnerMark?: PlayerMark | null;
  difficulty: Difficulty;
  playerMark: PlayerMark;
  movesCount: number;
  durationSec: number;
  timestamp: number;
  boardSnapshot: BoardState;
  winningLine: readonly [number, number, number] | null;
}

export interface GameStats {
  totalGames: number;
  wins: number;
  draws: number;
  losses: number;
  currentStreak: number;
  bestWinStreak: number;
  unbeatenStreak: number;
  bestUnbeatenStreak: number;
  byDifficulty: Record<Difficulty, DifficultyStats>;
  recentMatches: MatchRecord[];
}
