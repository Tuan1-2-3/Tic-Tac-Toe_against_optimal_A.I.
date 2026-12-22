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
  filterMatchesByDifficulty,
  generateRoomCode,
  isValidPlayMode,
  isValidRoomCode,
  MAX_RECENT_MATCHES,
  recordLocal2PMatch,
  recordMatchResult,
  toFirestoreCategoryName,
  toFirestoreDifficultyName,
} from './stats';
import { createWinParticles, getWinningLineOrigins, stepParticles } from './particles';
import { getTranslations, isValidLanguage } from './i18n';
import {
  BOARD_THEMES,
  DISPLAY_MODES,
  isValidBoardTheme,
  isValidDisplayMode,
  migrateLegacyThemePreference,
  resolveEffectiveDisplayMode,
} from './themes';
import {
  canJoinRoom,
  computeBoardDiffIndex,
  computeOnlineStatsFromMatches,
  encodeBoardToString,
  encodeWinningLineToString,
  formatFirebaseError,
  getPlayerMarkInRoom,
  isUsersTurnInRoom,
  normalizeMatchFromFirestore,
  normalizeOnlineRoomFromFirestore,
  outcomeNameToPlayerOutcome,
  outcomeToOutcomeName,
  sanitizeFirestoreId,
  sanitizeFirestoreName,
} from './online';
import type { BoardState, MatchRecord, PlayerMark } from './types';

test('PlayMode validation and Firestore enum mapping align with Android schema', () => {
  assert.equal(isValidPlayMode('solo_ai'), true);
  assert.equal(isValidPlayMode('online'), true);
  assert.equal(isValidPlayMode('local_2p'), true);
  assert.equal(isValidPlayMode('tournament'), false);
  assert.equal(isValidPlayMode('unknown'), false);

  assert.equal(toFirestoreCategoryName('solo_ai'), 'VS_AI');
  assert.equal(toFirestoreCategoryName('online'), 'ONLINE');
  assert.equal(toFirestoreCategoryName('local_2p'), 'TWO_PLAYER');

  assert.equal(toFirestoreDifficultyName('easy'), 'EASY');
  assert.equal(toFirestoreDifficultyName('medium'), 'MEDIUM');
  assert.equal(toFirestoreDifficultyName('unbeatable'), 'OPTIMAL');
});

test('Room code generator produces valid 6-char uppercase alphanumeric codes', () => {
  for (let i = 0; i < 20; i++) {
    const code = generateRoomCode();
    assert.equal(code.length, 6);
    assert.equal(isValidRoomCode(code), true);
  }
  assert.equal(isValidRoomCode('ab12cd'), true);
  assert.equal(isValidRoomCode('AB12'), false);
  assert.equal(isValidRoomCode('AB12-C'), false);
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
  assert.equal(series[0].outcome, 'win');
  assert.equal(series[0].wins, 1);
  assert.equal(series[0].draws, 0);
  assert.equal(series[0].losses, 0);
  assert.equal(series[9].wins, 4);
  assert.equal(series[9].draws, 3);
  assert.equal(series[9].losses, 3);
});

test('5 Material You palettes, DisplayMode options, and legacy theme migration work correctly', () => {
  assert.deepEqual(
    BOARD_THEMES.map((t) => t.id),
    ['default', 'ocean', 'forest', 'lavender', 'sunset']
  );
  assert.deepEqual(DISPLAY_MODES, ['light', 'dark', 'auto']);

  assert.equal(isValidBoardTheme('default'), true);
  assert.equal(isValidBoardTheme('ocean'), true);
  assert.equal(isValidBoardTheme('forest'), true);
  assert.equal(isValidBoardTheme('lavender'), true);
  assert.equal(isValidBoardTheme('sunset'), true);
  assert.equal(isValidBoardTheme('wallpaper'), false);
  assert.equal(isValidBoardTheme('classic'), false);

  assert.equal(isValidDisplayMode('light'), true);
  assert.equal(isValidDisplayMode('dark'), true);
  assert.equal(isValidDisplayMode('auto'), true);
  assert.equal(isValidDisplayMode('system'), false);

  assert.equal(resolveEffectiveDisplayMode('light', true), 'light');
  assert.equal(resolveEffectiveDisplayMode('dark', false), 'dark');
  assert.equal(resolveEffectiveDisplayMode('auto', true), 'dark');
  assert.equal(resolveEffectiveDisplayMode('auto', false), 'light');

  assert.deepEqual(migrateLegacyThemePreference('classic'), {
    theme: 'default',
    displayMode: 'light',
  });
  assert.deepEqual(migrateLegacyThemePreference('dark'), {
    theme: 'default',
    displayMode: 'dark',
  });
  assert.deepEqual(migrateLegacyThemePreference('forest'), {
    theme: 'forest',
  });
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
  const board: BoardState = ['O', 'O', null, 'X', 'X', null, null, null, null];
  const decision = chooseAiMove(board, 'O', 'unbeatable', () => 0.5);
  assert.ok(decision !== null);
  assert.equal(decision.index, 2);
  assert.ok(decision.score > 0);
});

test('Unbeatable AI blocks immediate human winning threat', () => {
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

  verifyAiNeverLoses(createEmptyBoard(), 'X', 'O');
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

test('Bilingual i18n covers Settings screen, Online mode, 5 palettes, and dynamic AI reason', () => {
  assert.equal(isValidLanguage('vi'), true);
  assert.equal(isValidLanguage('en'), true);
  assert.equal(isValidLanguage('fr'), false);

  const vi = getTranslations('vi');
  const en = getTranslations('en');
  assert.equal(vi.startGame, 'Bắt đầu ván đấu');
  assert.equal(en.startGame, 'Start Match');
  assert.equal(vi.settingsTitle, 'Cài đặt');
  assert.equal(en.settingsTitle, 'Settings');
  assert.equal(vi.settingsVersionLabel, 'Phiên bản 5.0');
  assert.equal(en.settingsVersionLabel, 'Version 5.0');
  assert.equal(vi.onlineBannerTitle, 'Thi đấu trực tuyến thời gian thực');
  assert.equal(en.onlineBannerTitle, 'Real-time online multiplayer');
  assert.equal(vi.modalRoomCodeTile, 'Mã phòng');
  assert.equal(en.modalRoomCodeTile, 'Room');
  assert.ok(vi.modalSubtitles.onlineWin('Minh', 5).includes('Minh'));
  assert.ok(en.modalSubtitles.onlineDraw('Minh', 9).includes('9'));
  assert.ok(en.modalSubtitles.onlineLoss('Minh', 6).includes('Minh'));

  for (const palette of ['default', 'ocean', 'forest', 'lavender', 'sunset'] as const) {
    assert.ok(vi.themeLabels[palette].label.length > 0);
    assert.ok(en.themeLabels[palette].label.length > 0);
  }

  const board: BoardState = ['X', 'X', null, 'O', 'O', null, null, null, null];
  const enHint = analyzeBoardForPlayer(board, 'X', 'en').find((a) => a.index === 2);
  assert.equal(enHint?.label, 'Win');

  const enAiMove = chooseAiMove(board, 'O', 'unbeatable', () => 0.5, 'en');
  assert.ok(enAiMove?.reason.includes('row 2, col 3'));

  const viDecision = chooseAiMove(board, 'O', 'unbeatable', () => 0.5, 'vi');
  assert.ok(viDecision !== null);
  const dynamicEn = describeMoveReason(
    viDecision.boardBefore,
    viDecision.index,
    viDecision.aiMark,
    viDecision.score,
    viDecision.difficulty,
    'en'
  );
  assert.ok(dynamicEn.includes('row 2, col 3'));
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

test('Online room helpers normalize Android Firestore string board & enforce turn/join guards', () => {
  const room = normalizeOnlineRoomFromFirestore('ab12cd', {
    publicRoom: true,
    status: 'waiting',
    hostUid: 'u1',
    hostName: 'Tuan',
    currentTurn: 'X',
    outcome: 'PLAYING',
    moveCount: 0,
    memberUids: ['u1'],
    board: '.........',
  });
  assert.equal(room.roomCode, 'AB12CD');
  assert.equal(room.board.length, 9);
  assert.equal(room.board.every((c) => c === null), true);
  assert.equal(room.guestUid, null);
  assert.equal(getPlayerMarkInRoom(room, 'u1'), 'X');
  assert.equal(getPlayerMarkInRoom(room, 'u2'), null);
  assert.equal(canJoinRoom(room, 'u2'), true);
  assert.equal(isUsersTurnInRoom(room, 'u1'), false);

  const playingRoom = normalizeOnlineRoomFromFirestore('AB12CD', {
    publicRoom: true,
    status: 'playing',
    hostUid: 'u1',
    guestUid: 'u2',
    hostName: 'Tuan',
    guestName: 'Minh',
    currentTurn: 'O',
    outcome: 'PLAYING',
    moveCount: 1,
    memberUids: ['u1', 'u2'],
    board: 'X........',
  });
  assert.equal(playingRoom.board[0], 'X');
  assert.equal(getPlayerMarkInRoom(playingRoom, 'u2'), 'O');
  assert.equal(isUsersTurnInRoom(playingRoom, 'u1'), false);
  assert.equal(isUsersTurnInRoom(playingRoom, 'u2'), true);
  assert.equal(canJoinRoom(playingRoom, 'u3'), false);
  assert.equal(canJoinRoom(playingRoom, 'u2'), true);

  const finishedRoom = normalizeOnlineRoomFromFirestore('AB12CD', {
    publicRoom: true,
    status: 'finished',
    hostUid: 'u1',
    guestUid: 'u2',
    hostName: 'Tuan',
    guestName: 'Minh',
    currentTurn: 'X',
    outcome: 'WIN_X',
    winnerUid: 'u1',
    winningLine: '0,1,2',
    moveCount: 5,
    memberUids: ['u1', 'u2'],
    board: 'XXXOO....',
  });
  assert.equal(finishedRoom.winnerMark, 'X');
  assert.deepEqual(finishedRoom.winningLine, [0, 1, 2]);
  assert.equal(finishedRoom.isDraw, false);
});

test('Firestore match normalization and online stats aggregation handle exact Android schema', () => {
  const m1 = normalizeMatchFromFirestore('m1', {
    categoryName: 'ONLINE',
    difficultyName: 'OPTIMAL',
    humanSymbol: 'X',
    firstPlayer: 'X',
    outcomeName: 'WIN_X',
    moveCount: 5,
    durationSeconds: 18,
    playedAtMillis: 1000,
    boardSnapshot: 'XXXOO....',
    winningLine: '0,1,2',
  });
  const m2 = normalizeMatchFromFirestore('m2', {
    categoryName: 'VS_AI',
    difficultyName: 'EASY',
    humanSymbol: 'O',
    firstPlayer: 'X',
    outcomeName: 'WIN_X',
    moveCount: 6,
    durationSeconds: 11,
    playedAtMillis: 2000,
    boardSnapshot: 'XXXOO....',
  });
  const m3 = normalizeMatchFromFirestore('m3', {
    categoryName: 'ONLINE',
    difficultyName: 'OPTIMAL',
    humanSymbol: 'O',
    firstPlayer: 'X',
    outcomeName: 'WIN_X',
    moveCount: 5,
    durationSeconds: 14,
    playedAtMillis: 3000,
    boardSnapshot: 'XXXOO....',
  });
  assert.ok(m1 !== null && m2 !== null && m3 !== null);
  assert.equal(m1.mode, 'online');
  assert.equal(m1.outcome, 'win');
  assert.equal(m1.winnerMark, 'X');
  assert.deepEqual(m1.winningLine, [0, 1, 2]);
  assert.equal(m2.mode, 'solo_ai');
  assert.equal(m2.difficulty, 'easy');
  assert.equal(m2.outcome, 'loss');
  assert.equal(m3.outcome, 'loss');

  const onlineStats = computeOnlineStatsFromMatches([m1, m2, m3]);
  assert.deepEqual(onlineStats, { wins: 1, draws: 0, losses: 1 });

  assert.ok(formatFirebaseError({ code: 'auth/unauthorized-domain' }, 'vi').includes('Authorized domains'));
  assert.ok(formatFirebaseError({ code: 'room-not-found' }, 'en').includes('Room code not found'));
  assert.ok(formatFirebaseError({ code: 'unavailable' }, 'vi').includes('Cloud Firestore'));
  assert.ok(formatFirebaseError({ code: 'deadline-exceeded' }, 'en').includes('Cloud Firestore'));
  assert.ok(formatFirebaseError({ code: 'failed-precondition' }, 'vi').includes('index'));
});

test('Android Firestore encoders enforce string formats, max lengths, and board diff highlight', () => {
  assert.equal(encodeBoardToString(createEmptyBoard()), '.........');
  assert.equal(
    encodeBoardToString(['X', null, 'O', null, 'X', null, null, null, 'O']),
    'X.O.X...O'
  );
  assert.equal(encodeWinningLineToString([0, 4, 8]), '0,4,8');
  assert.equal(encodeWinningLineToString(null), undefined);

  assert.equal(sanitizeFirestoreName('   ', 'Player'), 'Player');
  assert.equal(sanitizeFirestoreName('A'.repeat(90)).length, 60);
  assert.match(sanitizeFirestoreId('room:123/abc!'), /^[A-Za-z0-9_-]+$/);

  assert.equal(outcomeToOutcomeName('win', 'X'), 'WIN_X');
  assert.equal(outcomeToOutcomeName('loss', 'X'), 'WIN_O');
  assert.equal(outcomeToOutcomeName('draw', 'O'), 'DRAW');
  assert.equal(outcomeNameToPlayerOutcome('WIN_O', 'O'), 'win');
  assert.equal(outcomeNameToPlayerOutcome('WIN_X', 'O'), 'loss');
  assert.equal(outcomeNameToPlayerOutcome('DRAW', 'X'), 'draw');

  const b0 = createEmptyBoard();
  const b1: BoardState = ['X', null, null, null, null, null, null, null, null];
  const b2: BoardState = ['X', null, null, null, 'O', null, null, null, null];
  assert.equal(computeBoardDiffIndex(b0, b1), 0);
  assert.equal(computeBoardDiffIndex(b1, b2), 4);
  assert.equal(computeBoardDiffIndex(b0, b2), null); // multiple changes ignored
  assert.equal(computeBoardDiffIndex(null, b1), null);
});
