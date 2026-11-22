import type { BoardState, CellValue, Language, PlayerMark, WinResult } from './types';

export const WINNING_LINES: readonly (readonly [number, number, number])[] = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

export function createEmptyBoard(): CellValue[] {
  return Array<CellValue>(9).fill(null);
}

export function getOpponentMark(mark: PlayerMark): PlayerMark {
  return mark === 'X' ? 'O' : 'X';
}

export function checkWinner(board: BoardState): WinResult | null {
  for (let i = 0; i < WINNING_LINES.length; i++) {
    const line = WINNING_LINES[i];
    const [a, b, c] = line;
    const first = board[a];
    if (first !== null && first === board[b] && first === board[c]) {
      return {
        winner: first,
        line,
        lineIndex: i,
      };
    }
  }
  return null;
}

export function getAvailableMoves(board: BoardState): number[] {
  const moves: number[] = [];
  for (let i = 0; i < board.length; i++) {
    if (board[i] === null) {
      moves.push(i);
    }
  }
  return moves;
}

export function isBoardFull(board: BoardState): boolean {
  return board.every((cell) => cell !== null);
}

export function findImmediateWinningMoves(board: BoardState, mark: PlayerMark): number[] {
  const winningMoves: number[] = [];
  for (let i = 0; i < board.length; i++) {
    if (board[i] !== null) continue;
    const next = [...board];
    next[i] = mark;
    const result = checkWinner(next);
    if (result?.winner === mark) {
      winningMoves.push(i);
    }
  }
  return winningMoves;
}

export function countForkThreats(board: BoardState, mark: PlayerMark): number {
  let threats = 0;
  for (const [a, b, c] of WINNING_LINES) {
    const cells = [board[a], board[b], board[c]];
    const markCount = cells.filter((v) => v === mark).length;
    const emptyCount = cells.filter((v) => v === null).length;
    if (markCount === 2 && emptyCount === 1) {
      threats++;
    }
  }
  return threats;
}

export function getCellLabel(index: number, language: Language = 'vi'): string {
  const row = Math.floor(index / 3) + 1;
  const col = (index % 3) + 1;
  return language === 'en' ? `row ${row}, col ${col}` : `hàng ${row}, cột ${col}`;
}
