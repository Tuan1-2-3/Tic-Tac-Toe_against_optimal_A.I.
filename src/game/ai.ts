import {
  checkWinner,
  countForkThreats,
  findImmediateWinningMoves,
  getAvailableMoves,
  getCellLabel,
  getOpponentMark,
  isBoardFull,
} from './rules';
import type {
  AiMoveDecision,
  BoardState,
  CellAnalysis,
  Difficulty,
  Language,
  PlayerMark,
} from './types';

// Positional priority order for move ordering (Center -> Corners -> Edges)
// Improves alpha-beta pruning cutoffs and ensures aesthetically natural play among tied moves
const POSITIONAL_PRIORITY: readonly number[] = [4, 0, 2, 6, 8, 1, 3, 5, 7];

interface MinimaxCounters {
  nodes: number;
}

/**
 * Alpha-Beta pruned Minimax with depth-weighted terminal scoring.
 * Maximizes for `aiMark`, minimizes for `humanMark`.
 */
export function minimax(
  board: BoardState,
  depth: number,
  isMaximizing: boolean,
  aiMark: PlayerMark,
  alpha: number,
  beta: number,
  counters: MinimaxCounters
): number {
  counters.nodes++;

  const win = checkWinner(board);
  if (win !== null) {
    return win.winner === aiMark ? 10 - depth : depth - 10;
  }
  if (isBoardFull(board)) {
    return 0;
  }

  const humanMark = getOpponentMark(aiMark);
  const available = getAvailableMoves(board);
  available.sort((a, b) => POSITIONAL_PRIORITY.indexOf(a) - POSITIONAL_PRIORITY.indexOf(b));

  if (isMaximizing) {
    let best = -Infinity;
    for (const move of available) {
      const next = [...board];
      next[move] = aiMark;
      const evalScore = minimax(next, depth + 1, false, aiMark, alpha, beta, counters);
      if (evalScore > best) best = evalScore;
      if (best > alpha) alpha = best;
      if (beta <= alpha) break;
    }
    return best;
  } else {
    let best = Infinity;
    for (const move of available) {
      const next = [...board];
      next[move] = humanMark;
      const evalScore = minimax(next, depth + 1, true, aiMark, alpha, beta, counters);
      if (evalScore < best) best = evalScore;
      if (best < beta) beta = best;
      if (beta <= alpha) break;
    }
    return best;
  }
}

export function describeMoveReason(
  boardBefore: BoardState,
  moveIndex: number,
  aiMark: PlayerMark,
  score: number,
  difficulty: Difficulty,
  language: Language = 'vi'
): string {
  const cell = getCellLabel(moveIndex, language);
  const humanMark = getOpponentMark(aiMark);
  const immediateWins = findImmediateWinningMoves(boardBefore, aiMark);
  if (immediateWins.includes(moveIndex)) {
    return language === 'en'
      ? `Completes the winning line at ${cell}`
      : `Chớp thời cơ hoàn thành đường thắng tại ${cell}`;
  }

  const opponentWins = findImmediateWinningMoves(boardBefore, humanMark);
  if (opponentWins.includes(moveIndex)) {
    return language === 'en'
      ? `Blocks your winning threat at ${cell}`
      : `Phòng thủ kịp thời, chặn đường thắng của bạn tại ${cell}`;
  }

  const nextBoard = [...boardBefore];
  nextBoard[moveIndex] = aiMark;
  if (countForkThreats(nextBoard, aiMark) >= 2) {
    return language === 'en'
      ? `Creates a double-threat fork at ${cell}`
      : `Tạo thế gọng kìm (Fork) mở 2 đường thắng cùng lúc tại ${cell}`;
  }

  const occupiedCount = boardBefore.filter((c) => c !== null).length;
  if (occupiedCount === 0) {
    if (language === 'en') {
      return moveIndex === 4
        ? 'Opens in the center to control 4 winning lines'
        : `Opens strategically in the corner at ${cell}`;
    }
    return moveIndex === 4
      ? 'Khai cuộc chiếm tâm bàn cờ để kiểm soát 4 đường thắng'
      : `Khai cuộc góc chiến lược tại ${cell}`;
  }

  if (moveIndex === 4 && boardBefore[4] === null) {
    return language === 'en'
      ? 'Claims the center square to maximize line control'
      : 'Chiếm giữ ô trung tâm nhằm tối đa hóa hướng phát triển';
  }

  if (difficulty === 'easy' && score < 0) {
    return language === 'en'
      ? `Exploratory move at ${cell}`
      : `Nước đi thử nghiệm tại ${cell}`;
  }

  if (score > 0) {
    return language === 'en'
      ? `Secures a forced winning branch via ${cell}`
      : `Dẫn vào nhánh thắng chắc chắn qua ${cell}`;
  }

  if (score === 0) {
    return language === 'en'
      ? `Maintains optimal draw balance at ${cell}`
      : `Giữ thế cân bằng tối ưu tại ${cell}`;
  }

  return language === 'en'
    ? `Extends defensive resistance at ${cell}`
    : `Chọn phương án kéo dài thế trận tại ${cell}`;
}

function getAllEvaluatedMoves(
  board: BoardState,
  aiMark: PlayerMark
): { candidates: { index: number; score: number }[]; nodesEvaluated: number } {
  const available = getAvailableMoves(board);
  available.sort((a, b) => POSITIONAL_PRIORITY.indexOf(a) - POSITIONAL_PRIORITY.indexOf(b));

  const counters: MinimaxCounters = { nodes: 0 };
  const candidates: { index: number; score: number }[] = [];

  // Fast symmetry optimization for completely empty board (opening move as first player)
  if (available.length === 9) {
    // Center (4) and corners (0, 2, 6, 8) all evaluate to 0 against optimal play,
    // and corners/center offer the strongest practical traps.
    return {
      candidates: [
        { index: 4, score: 0 },
        { index: 0, score: 0 },
        { index: 2, score: 0 },
        { index: 6, score: 0 },
        { index: 8, score: 0 },
        { index: 1, score: 0 },
        { index: 3, score: 0 },
        { index: 5, score: 0 },
        { index: 7, score: 0 },
      ],
      nodesEvaluated: 1,
    };
  }

  for (const move of available) {
    const next = [...board];
    next[move] = aiMark;
    const score = minimax(next, 0, false, aiMark, -Infinity, Infinity, counters);
    candidates.push({ index: move, score });
  }

  candidates.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return POSITIONAL_PRIORITY.indexOf(a.index) - POSITIONAL_PRIORITY.indexOf(b.index);
  });

  return { candidates, nodesEvaluated: counters.nodes };
}

function pickRandom<T>(items: readonly T[], rng: () => number): T {
  const idx = Math.floor(rng() * items.length);
  return items[Math.min(idx, items.length - 1)];
}

export function chooseAiMove(
  board: BoardState,
  aiMark: PlayerMark,
  difficulty: Difficulty,
  rng: () => number = Math.random,
  language: Language = 'vi'
): AiMoveDecision | null {
  const start = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const available = getAvailableMoves(board);
  if (available.length === 0 || checkWinner(board) !== null) {
    return null;
  }

  const { candidates, nodesEvaluated } = getAllEvaluatedMoves(board, aiMark);
  const humanMark = getOpponentMark(aiMark);
  const immediateWins = findImmediateWinningMoves(board, aiMark);
  const immediateBlocks = findImmediateWinningMoves(board, humanMark);

  let chosen = candidates[0];

  if (difficulty === 'unbeatable') {
    // Strictly optimal score. Among tied top moves, prioritize immediate win,
    // center/fork creation, or pick randomly among equally top-ranked openings for variety.
    const bestScore = candidates[0].score;
    const topTied = candidates.filter((c) => c.score === bestScore);

    if (available.length === 9) {
      // Opening move: pick between center and corners for natural strategic variety
      const openingPool = topTied.filter((c) => c.index === 4 || [0, 2, 6, 8].includes(c.index));
      chosen = pickRandom(openingPool, rng);
    } else {
      // Check if any top-tied move creates a fork
      const forkMoves = topTied.filter((c) => {
        const next = [...board];
        next[c.index] = aiMark;
        return countForkThreats(next, aiMark) >= 2;
      });
      if (forkMoves.length > 0) {
        chosen = forkMoves[0];
      } else if (topTied.some((c) => c.index === 4)) {
        chosen = topTied.find((c) => c.index === 4)!;
      } else {
        // Pick among top corner moves if tied, otherwise topTied[0]
        const corners = topTied.filter((c) => [0, 2, 6, 8].includes(c.index));
        chosen = corners.length > 0 ? pickRandom(corners, rng) : pickRandom(topTied, rng);
      }
    }
  } else if (difficulty === 'medium') {
    // Tactical AI: Always takes immediate win; blocks threats 85% of the time;
    // plays optimal Minimax 65% of the time, otherwise picks a top-half positional move.
    if (immediateWins.length > 0) {
      chosen = candidates.find((c) => c.index === immediateWins[0]) ?? candidates[0];
    } else if (immediateBlocks.length > 0 && rng() < 0.85) {
      chosen = candidates.find((c) => c.index === immediateBlocks[0]) ?? candidates[0];
    } else if (rng() < 0.65) {
      chosen = candidates[0];
    } else {
      const poolSize = Math.min(candidates.length, 3);
      chosen = pickRandom(candidates.slice(0, poolSize), rng);
    }
  } else {
    // Easy AI: Beginner-friendly — spots wins 55% of the time, blocks 30% of the time,
    // otherwise plays a random legal cell.
    if (immediateWins.length > 0 && rng() < 0.55) {
      chosen = candidates.find((c) => c.index === immediateWins[0]) ?? candidates[0];
    } else if (immediateBlocks.length > 0 && rng() < 0.3) {
      chosen = candidates.find((c) => c.index === immediateBlocks[0]) ?? candidates[0];
    } else {
      chosen = pickRandom(candidates, rng);
    }
  }

  const end = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const outcomeForecast =
    chosen.score > 0 ? 'win' : chosen.score === 0 ? 'draw' : 'loss';

  return {
    index: chosen.index,
    score: chosen.score,
    nodesEvaluated,
    computeTimeMs: Math.max(1, Math.round(end - start)),
    reason: describeMoveReason(board, chosen.index, aiMark, chosen.score, difficulty, language),
    outcomeForecast,
    boardBefore: [...board],
    aiMark,
    difficulty,
  };
}

/**
 * Evaluates every legal move from the perspective of `playerMark`
 * so the player can toggle optimal move hints and learn strategy.
 */
export function analyzeBoardForPlayer(
  board: BoardState,
  playerMark: PlayerMark,
  language: Language = 'vi'
): CellAnalysis[] {
  const available = getAvailableMoves(board);
  if (available.length === 0 || checkWinner(board) !== null) {
    return [];
  }

  const { candidates } = getAllEvaluatedMoves(board, playerMark);
  const bestScore = candidates[0].score;

  return candidates.map((c) => {
    const verdict: CellAnalysis['verdict'] =
      c.score > 0 ? 'win' : c.score === 0 ? 'draw' : 'loss';
    const label =
      language === 'en'
        ? c.score > 0
          ? 'Win'
          : c.score === 0
            ? 'Draw'
            : 'Loss'
        : c.score > 0
          ? 'Thắng'
          : c.score === 0
            ? 'Hòa'
            : 'Thua';
    return {
      index: c.index,
      score: c.score,
      verdict,
      label,
      isOptimal: c.score === bestScore,
    };
  });
}
