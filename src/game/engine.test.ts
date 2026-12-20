import test from 'node:test';
import assert from 'node:assert/strict';
import { analyzeBoardForPlayer, chooseAiMove, describeMoveReason } from './ai';
import {
  checkWinner,
  createEmptyBoard,
  findImmediateWinningMoves,
  getAvailableMoves,
  getOpponentMark,
  isBoardFull,
  WINNING_LINES,
} from './rules';
import {
  buildTrendSeries,
  calculateUnbeatenRate,
  calculateWinRate,
  createInitialStats,
  createLocal2PStats,
  createTournamentSession,
  filterMatchesByDifficulty,
  getTournamentDifficultyStats,
  isValidPlayMode,
  MAX_RECENT_MATCHES,
  recordLocal2PMatch,
  recordMatchResult,
  recordTournamentMatch,
} from './stats';
import { createWinParticles, getWinningLineOrigins, stepParticles } from './particles';
import { getTranslations, isValidLanguage } from './i18n';
import { BOARD_THEMES, isValidBoardTheme } from './themes';
import type { BoardState, MatchRecord, PlayerMark } from './types';

test('Tournament mode tracks session win streak across multiple games without resetting best streak', () => {
  assert.equal(isValidPlayMode('solo_ai'), true);
  assert.equal(isValidPlayMode('tournament'), true);
  assert.equal(isValidPlayMode('local_2p'), true);
  assert.equal(isValidPlayMode('unknown'), false);

  let session = createTournamentSession();
  session = recordTournamentMatch(session, 'win');
  session = recordTournamentMatch(session, 'win');
  session = recordTournamentMatch(session, 'win');
  assert.equal(session.gamesPlayed, 3);
  assert.equal(session.wins, 3);
  assert.equal(session.winStreak, 3);
  assert.equal(session.bestWinStreak, 3);

  // Draw breaks current win streak, preserves wins and bestWinStreak
  session = recordTournamentMatch(session, 'draw');
  assert.equal(session.gamesPlayed, 4);
  assert.equal(session.wins, 3);
  assert.equal(session.draws, 1);
  assert.equal(session.winStreak, 0);
  assert.equal(session.bestWinStreak, 3);

  // New win starts streak at 1
  session = recordTournamentMatch(session, 'win');
  assert.equal(session.winStreak, 1);
  assert.equal(session.bestWinStreak, 3);
});

test('Local 2-Player stats accurately count X wins, O wins, and draws', () => {
  let p2 = createLocal2PStats();
  p2 = recordLocal2PMatch(p2, 'X');
  p2 = recordLocal2PMatch(p2, 'O');
  p2 = recordLocal2PMatch(p2, null);
  p2 = recordLocal2PMatch(p2, 'X');
  assert.equal(p2.gamesPlayed, 4);
  assert.equal(p2.xWins, 2);
  assert.equal(p2.oWins, 1);
  assert.equal(p2.draws, 1);
});

test('buildTrendSeries slices last 10 matches chronologically with cumulative totals', () => {
  assert.deepEqual(buildTrendSeries([]), []);

  // Create 12 matches (newest-first in stats.recentMatches):
  // Oldest 2 (id 1, 2) should be excluded; latest 10 (id 3..12) included chronologically
  const matches: MatchRecord[] = [];
  for (let i = 12; i >= 1; i--) {
    const outcome = i % 3 === 0 ? 'win' : i % 3 === 1 ? 'draw' : 'loss';
    matches.push({
      id: `m-${i}`,
      outcome,
      difficulty: 'medium',
      playerMark: 'X',
      movesCount: 5,
      durationSec: 10,
      timestamp: i * 1000,
      boardSnapshot: createEmptyBoard(),
      winningLine: null,
    });
  }

  const series = buildTrendSeries(matches, 10);
  assert.equal(series.length, 10);
  assert.equal(series[0].label, '#1');
  assert.equal(series[9].label, '#10');
  // Match #3 (oldest in window) is outcome 'win'
  assert.equal(series[0].outcome, 'win');
  assert.equal(series[0].wins, 1);
  assert.equal(series[0].draws, 0);
  assert.equal(series[0].losses, 0);
  // Last point cumulative totals across ids 3..12 (4 wins: 3,6,9,12; 3 draws: 4,7,10; 3 losses: 5,8,11)
  assert.equal(series[9].wins, 4);
  assert.equal(series[9].draws, 3);
  assert.equal(series[9].losses, 3);
});

test('BoardTheme options and validator cover classic, ocean, and dark', () => {
  assert.deepEqual(
    BOARD_THEMES.map((t) => t.id),
    ['classic', 'ocean', 'dark']
  );
  assert.equal(isValidBoardTheme('classic'), true);
  assert.equal(isValidBoardTheme('ocean'), true);
  assert.equal(isValidBoardTheme('dark'), true);
  assert.equal(isValidBoardTheme('invalid'), false);
});

test('checkWinner detects all 8 winning lines for X and O', () => {
  for (const mark of ['X', 'O'] as const) {
    for (let i = 0; i < WINNING_LINES.length; i++) {
      const board = createEmptyBoard();
      const [a, b, c] = WINNING_LINES[i];
      board[a] = mark;
      board[b] = mark;
      board[c] = mark;
      const result = checkWinner(board);
      assert.ok(result !== null);
      assert.equal(result.winner, mark);
      assert.deepEqual(result.line, WINNING_LINES[i]);
    }
  }
});

test('isBoardFull and draw state work accurately', () => {
  const drawBoard: BoardState = ['X', 'O', 'X', 'X', 'O', 'O', 'O', 'X', 'X'];
  assert.equal(isBoardFull(drawBoard), true);
  assert.equal(checkWinner(drawBoard), null);
});

test('Unbeatable AI takes immediate winning move instead of delaying', () => {
  // O has 0 and 1, empty at 2. X threatens at 6. O must win immediately at 2.
  const board: BoardState = ['O', 'O', null, 'X', 'X', null, null, null, null];
  const decision = chooseAiMove(board, 'O', 'unbeatable', () => 0.5);
  assert.ok(decision !== null);
  assert.equal(decision.index, 2);
  assert.ok(decision.score > 0);
});

test('Unbeatable AI blocks immediate human winning threat', () => {
  // X has 0 and 4, threatens 8. O must block 8.
  const board: BoardState = ['X', null, null, null, 'X', null, null, null, null];
  const decision = chooseAiMove(board, 'O', 'unbeatable', () => 0.5);
  assert.ok(decision !== null);
  assert.equal(decision.index, 8);
});

test('Exhaustive proof: Unbeatable AI NEVER loses against every possible human move sequence (AI as O and AI as X)', () => {
  function verifyAiNeverLoses(board: BoardState, turn: PlayerMark, aiMark: PlayerMark): void {
    const win = checkWinner(board);
    if (win !== null) {
      assert.notEqual(
        win.winner,
        getOpponentMark(aiMark),
        `AI (${aiMark}) lost on board: ${JSON.stringify(board)}`
      );
      return;
    }
    if (isBoardFull(board)) {
      return;
    }

    if (turn === aiMark) {
      const decision = chooseAiMove(board, aiMark, 'unbeatable', () => 0.25);
      assert.ok(decision !== null);
      assert.equal(board[decision.index], null);
      const next = [...board];
      next[decision.index] = aiMark;
      verifyAiNeverLoses(next, getOpponentMark(aiMark), aiMark);
    } else {
      const humanMoves = getAvailableMoves(board);
      for (const move of humanMoves) {
        const next = [...board];
        next[move] = turn;
        verifyAiNeverLoses(next, aiMark, aiMark);
      }
    }
  }

  // Case 1: Human is X (goes first), AI is O (goes second)
  verifyAiNeverLoses(createEmptyBoard(), 'X', 'O');

  // Case 2: AI is X (goes first), Human is O (goes second)
  verifyAiNeverLoses(createEmptyBoard(), 'X', 'X');
});

test('Easy and Medium AI always select legal moves and Medium takes immediate wins', () => {
  const board: BoardState = ['X', 'X', null, 'O', 'O', null, null, null, null];
  const mediumWin = chooseAiMove(board, 'X', 'medium', () => 0.9);
  assert.ok(mediumWin !== null);
  assert.equal(mediumWin.index, 2);

  const easyMove = chooseAiMove(board, 'O', 'easy', () => 0.95);
  assert.ok(easyMove !== null);
  assert.equal(board[easyMove.index], null);
});

test('analyzeBoardForPlayer marks optimal moves accurately', () => {
  // X has 0 and 1, can win immediately at 2
  const board: BoardState = ['X', 'X', null, 'O', 'O', null, null, null, null];
  const analysis = analyzeBoardForPlayer(board, 'X');
  const cell2 = analysis.find((a) => a.index === 2);
  assert.ok(cell2 !== undefined);
  assert.equal(cell2.verdict, 'win');
  assert.equal(cell2.isOptimal, true);
  assert.deepEqual(findImmediateWinningMoves(board, 'X'), [2]);
});

test('Stats reducer updates wins, draws, losses, streaks, and per-difficulty metrics', () => {
  let stats = createInitialStats();
  stats = recordMatchResult(stats, {
    id: 'm1',
    outcome: 'win',
    difficulty: 'easy',
    playerMark: 'X',
    movesCount: 5,
    durationSec: 12,
    timestamp: 1000,
    boardSnapshot: createEmptyBoard(),
    winningLine: [0, 1, 2],
  });
  assert.equal(stats.totalGames, 1);
  assert.equal(stats.wins, 1);
  assert.equal(stats.currentStreak, 1);
  assert.equal(stats.unbeatenStreak, 1);
  assert.equal(calculateWinRate(stats.wins, stats.totalGames), 100);

  stats = recordMatchResult(stats, {
    id: 'm2',
    outcome: 'draw',
    difficulty: 'unbeatable',
    playerMark: 'X',
    movesCount: 9,
    durationSec: 20,
    timestamp: 2000,
    boardSnapshot: createEmptyBoard(),
    winningLine: null,
  });
  assert.equal(stats.totalGames, 2);
  assert.equal(stats.draws, 1);
  assert.equal(stats.currentStreak, 0);
  assert.equal(stats.bestWinStreak, 1);
  assert.equal(stats.unbeatenStreak, 2);
  assert.equal(calculateUnbeatenRate(stats.wins, stats.draws, stats.totalGames), 100);
  assert.equal(stats.byDifficulty.unbeatable.draws, 1);

  stats = recordMatchResult(stats, {
    id: 'm3',
    outcome: 'loss',
    difficulty: 'medium',
    playerMark: 'O',
    movesCount: 6,
    durationSec: 15,
    timestamp: 3000,
    boardSnapshot: createEmptyBoard(),
    winningLine: [0, 4, 8],
  });
  assert.equal(stats.totalGames, 3);
  assert.equal(stats.losses, 1);
  assert.equal(stats.unbeatenStreak, 0);
  assert.equal(stats.bestUnbeatenStreak, 2);
  assert.equal(stats.recentMatches.length, 3);
});

test('Victory particle engine computes winning cell origins and steps physics until expiry', () => {
  const origins = getWinningLineOrigins(
    { left: 100, top: 200, width: 300, height: 300 },
    [0, 1, 2],
    { x: 0, y: 0 }
  );
  assert.equal(origins.length, 3);
  assert.ok(origins[0].x < origins[1].x && origins[1].x < origins[2].x);
  assert.equal(Math.round(origins[0].y), Math.round(origins[2].y));

  let seed = 0.25;
  const deterministicRng = () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };

  const particles = createWinParticles(origins, ['#0f766e', '#d9483b'], 10, deterministicRng);
  assert.equal(particles.length, 30);

  const afterStep = stepParticles(particles, 0.016);
  assert.equal(afterStep.length, 30);
  assert.notEqual(afterStep[0].x, particles[0].x);
  assert.ok(afterStep[0].life < particles[0].life);

  let current = particles;
  for (let i = 0; i < 60; i++) {
    current = stepParticles(current, 0.04);
  }
  assert.equal(current.length, 0);
});

test('Bilingual i18n supports both Vietnamese and English across AI insights and stats', () => {
  assert.equal(isValidLanguage('vi'), true);
  assert.equal(isValidLanguage('en'), true);
  assert.equal(isValidLanguage('fr'), false);

  const vi = getTranslations('vi');
  const en = getTranslations('en');
  assert.equal(vi.startGame, 'Bắt đầu ván đấu');
  assert.equal(en.startGame, 'Start Match');

  const board: BoardState = ['X', 'X', null, 'O', 'O', null, null, null, null];
  const enHint = analyzeBoardForPlayer(board, 'X', 'en').find((a) => a.index === 2);
  assert.equal(enHint?.label, 'Win');

  const enAiMove = chooseAiMove(board, 'O', 'unbeatable', () => 0.5, 'en');
  assert.ok(enAiMove?.reason.includes('row 2, col 3'));
});

test('Per-difficulty tournament streaks isolate Easy from Unbeatable and dynamic AI reason switches language', () => {
  let session = createTournamentSession();
  session = recordTournamentMatch(session, 'win', 'easy');
  session = recordTournamentMatch(session, 'win', 'easy');
  assert.equal(getTournamentDifficultyStats(session, 'easy').winStreak, 2);
  assert.equal(getTournamentDifficultyStats(session, 'unbeatable').winStreak, 0);

  session = recordTournamentMatch(session, 'win', 'unbeatable');
  assert.equal(getTournamentDifficultyStats(session, 'unbeatable').winStreak, 1);
  assert.equal(getTournamentDifficultyStats(session, 'easy').bestWinStreak, 2);

  // Dynamic AI move reason switching from vi to en
  const board: BoardState = ['X', 'X', null, 'O', 'O', null, null, null, null];
  const decision = chooseAiMove(board, 'O', 'unbeatable', () => 0.5, 'vi');
  assert.ok(decision !== null);
  const enReason = describeMoveReason(
    decision.boardBefore,
    decision.index,
    decision.aiMark,
    decision.score,
    decision.difficulty,
    'en'
  );
  assert.ok(enReason.includes('row 2, col 3'));
});

test('Difficulty filtering, 100-match cap, and English singular/plural formatting work correctly', () => {
  assert.equal(MAX_RECENT_MATCHES, 100);
  const en = getTranslations('en');
  assert.equal(en.modalRecordFull(1, 0, 1), '1 Win · 0 Draws · 1 Loss');
  assert.equal(en.modalRecordFull(2, 1, 0), '2 Wins · 1 Draw · 0 Losses');
  assert.equal(en.formatGamesCount(1), '1 game');
  assert.equal(en.formatGamesCount(3), '3 games');
  assert.equal(en.formatWinsCount(1), '1 win');
  assert.equal(en.formatWinsCount(4), '4 wins');

  const sample: MatchRecord[] = [
    {
      id: '1',
      outcome: 'win',
      difficulty: 'easy',
      playerMark: 'X',
      movesCount: 5,
      durationSec: 4,
      timestamp: 1,
      boardSnapshot: createEmptyBoard(),
      winningLine: [0, 1, 2],
    },
    {
      id: '2',
      outcome: 'draw',
      difficulty: 'unbeatable',
      playerMark: 'X',
      movesCount: 9,
      durationSec: 8,
      timestamp: 2,
      boardSnapshot: createEmptyBoard(),
      winningLine: null,
    },
  ];
  assert.equal(filterMatchesByDifficulty(sample, 'all').length, 2);
  assert.equal(filterMatchesByDifficulty(sample, 'easy').length, 1);
  assert.equal(filterMatchesByDifficulty(sample, 'medium').length, 0);
  assert.equal(filterMatchesByDifficulty(sample, 'unbeatable').length, 1);
});
