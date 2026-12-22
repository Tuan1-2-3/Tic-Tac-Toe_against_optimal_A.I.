import type {
  BoardState,
  CellValue,
  Difficulty,
  FirestoreCategoryName,
  FirestoreDifficultyName,
  Language,
  MatchOutcome,
  MatchRecord,
  OnlineStats,
  PlayMode,
  PlayerMark,
} from './types';

export type OnlineRoomStatus = 'waiting' | 'playing' | 'finished' | 'abandoned';
export type FirestoreRoomOutcome = 'PLAYING' | 'WIN_X' | 'WIN_O' | 'DRAW';
export type FirestoreMatchOutcomeName = 'WIN_X' | 'WIN_O' | 'DRAW';

export interface OnlineRoom {
  roomCode: string;
  hostUid: string;
  hostName: string;
  guestUid: string | null;
  guestName: string | null;
  publicRoom: boolean;
  status: OnlineRoomStatus;
  board: BoardState;
  currentTurn: PlayerMark;
  outcome: FirestoreRoomOutcome;
  winnerUid: string | null;
  winnerMark: PlayerMark | null;
  winningLine: readonly [number, number, number] | null;
  isDraw: boolean;
  moveCount: number;
  memberUids: string[];
  createdAtMs: number;
  updatedAtMs: number;
}

export interface OnlineUserProfile {
  uid: string;
  displayName: string;
  photoUrl: string | null;
  onlineWins: number;
  onlineDraws: number;
  onlineLosses: number;
}

export function sanitizeFirestoreName(raw: string | null | undefined, fallback = 'Player'): string {
  const trimmed = (raw ?? '').trim().slice(0, 60);
  return trimmed.length >= 1 ? trimmed : fallback;
}

export function sanitizeFirestoreId(raw: string): string {
  const cleaned = raw.replace(/[^A-Za-z0-9_-]/g, '-').slice(0, 128);
  return cleaned.length >= 1 ? cleaned : `match-${Date.now()}`;
}

export function encodeBoardToString(board: BoardState): string {
  let out = '';
  for (let i = 0; i < 9; i++) {
    const val = board[i];
    out += val === 'X' ? 'X' : val === 'O' ? 'O' : '.';
  }
  return out;
}

export function decodeBoardFromString(raw: unknown): BoardState {
  if (typeof raw === 'string' && raw.length >= 9) {
    const normalized: CellValue[] = Array(9).fill(null);
    for (let i = 0; i < 9; i++) {
      const ch = raw[i];
      normalized[i] = ch === 'X' || ch === 'O' ? ch : null;
    }
    return normalized;
  }
  if (Array.isArray(raw)) {
    const normalized: CellValue[] = Array(9).fill(null);
    for (let i = 0; i < 9; i++) {
      const val = raw[i];
      normalized[i] = val === 'X' || val === 'O' ? val : null;
    }
    return normalized;
  }
  return Array(9).fill(null) as CellValue[];
}

// Kept as alias for callers/tests
export const normalizeBoardFromFirestore = decodeBoardFromString;

export function encodeWinningLineToString(
  line: readonly [number, number, number] | null | undefined
): string | undefined {
  if (!line || line.length !== 3) return undefined;
  return `${line[0]},${line[1]},${line[2]}`;
}

export function decodeWinningLineFromString(
  raw: unknown
): readonly [number, number, number] | null {
  if (typeof raw === 'string' && raw.trim().length > 0) {
    const parts = raw
      .split(',')
      .map((s) => Number(s.trim()));
    if (parts.length === 3 && parts.every((n) => Number.isInteger(n) && n >= 0 && n <= 8)) {
      return [parts[0], parts[1], parts[2]];
    }
    return null;
  }
  if (Array.isArray(raw) && raw.length === 3) {
    const nums = raw.map((v) => Number(v));
    if (nums.some((n) => !Number.isInteger(n) || n < 0 || n > 8)) return null;
    return [nums[0], nums[1], nums[2]];
  }
  return null;
}

export const normalizeWinningLineFromFirestore = decodeWinningLineFromString;

export function computeBoardDiffIndex(
  prevBoard: BoardState | null,
  nextBoard: BoardState
): number | null {
  if (!prevBoard) return null;
  let diffIdx: number | null = null;
  for (let i = 0; i < 9; i++) {
    if (prevBoard[i] !== nextBoard[i]) {
      if (diffIdx !== null) return null; // Multiple cells changed (e.g. reset or initial load)
      diffIdx = i;
    }
  }
  return diffIdx;
}

// Android rule invariant: hostUid always plays 'X', guestUid always plays 'O'.
export function getPlayerMarkInRoom(
  room: Pick<OnlineRoom, 'hostUid' | 'guestUid'>,
  uid: string | null | undefined
): PlayerMark | null {
  if (!uid) return null;
  if (room.hostUid === uid) return 'X';
  if (room.guestUid === uid) return 'O';
  return null;
}

export function isUsersTurnInRoom(
  room: Pick<OnlineRoom, 'status' | 'hostUid' | 'guestUid' | 'currentTurn'>,
  uid: string | null | undefined
): boolean {
  if (room.status !== 'playing' || !uid) return false;
  const myMark = getPlayerMarkInRoom(room, uid);
  return myMark !== null && myMark === room.currentTurn;
}

export function canJoinRoom(
  room: Pick<OnlineRoom, 'status' | 'hostUid' | 'guestUid' | 'memberUids'>,
  uid: string | null | undefined
): boolean {
  if (!uid) return false;
  if (room.hostUid === uid || room.guestUid === uid || room.memberUids.includes(uid)) {
    return true;
  }
  return room.status === 'waiting' && room.guestUid === null && room.memberUids.length < 2;
}

export function outcomeToOutcomeName(
  outcome: MatchOutcome,
  humanSymbol: PlayerMark,
  winnerMark?: PlayerMark | null
): FirestoreMatchOutcomeName {
  if (outcome === 'draw') return 'DRAW';
  if (winnerMark === 'X') return 'WIN_X';
  if (winnerMark === 'O') return 'WIN_O';
  if (outcome === 'win') return humanSymbol === 'X' ? 'WIN_X' : 'WIN_O';
  return humanSymbol === 'X' ? 'WIN_O' : 'WIN_X';
}

export function outcomeNameToPlayerOutcome(
  outcomeName: unknown,
  humanSymbol: PlayerMark
): MatchOutcome {
  if (outcomeName === 'WIN_X') return humanSymbol === 'X' ? 'win' : 'loss';
  if (outcomeName === 'WIN_O') return humanSymbol === 'O' ? 'win' : 'loss';
  return 'draw';
}

function fromFirestoreCategory(raw: unknown): PlayMode {
  if (raw === 'ONLINE' || raw === 'online') return 'online';
  if (raw === 'TWO_PLAYER' || raw === 'local_2p') return 'local_2p';
  return 'solo_ai';
}

function fromFirestoreDifficulty(raw: unknown): Difficulty {
  if (raw === 'EASY' || raw === 'easy') return 'easy';
  if (raw === 'MEDIUM' || raw === 'medium') return 'medium';
  return 'unbeatable';
}

function extractTimestampMs(raw: unknown): number {
  if (typeof raw === 'number' && Number.isFinite(raw)) return raw;
  if (
    raw &&
    typeof raw === 'object' &&
    'toMillis' in raw &&
    typeof (raw as { toMillis: unknown }).toMillis === 'function'
  ) {
    return (raw as { toMillis: () => number }).toMillis();
  }
  return Date.now();
}

export function normalizeOnlineRoomFromFirestore(
  roomCode: string,
  raw: Record<string, unknown>
): OnlineRoom {
  const hostUid = typeof raw.hostUid === 'string' ? raw.hostUid : '';
  const guestUid =
    typeof raw.guestUid === 'string' && raw.guestUid.trim() ? raw.guestUid : null;
  const memberUids = Array.isArray(raw.memberUids)
    ? raw.memberUids.filter((v): v is string => typeof v === 'string')
    : [hostUid, ...(guestUid ? [guestUid] : [])].filter(Boolean);

  const rawStatus = typeof raw.status === 'string' ? raw.status.toLowerCase() : '';
  const status: OnlineRoomStatus =
    rawStatus === 'waiting' ||
    rawStatus === 'playing' ||
    rawStatus === 'finished' ||
    rawStatus === 'abandoned'
      ? rawStatus
      : 'waiting';

  const board = decodeBoardFromString(raw.board);
  const currentTurn: PlayerMark = raw.currentTurn === 'O' ? 'O' : 'X';
  const rawOutcome = typeof raw.outcome === 'string' ? raw.outcome : 'PLAYING';
  const outcome: FirestoreRoomOutcome =
    rawOutcome === 'WIN_X' || rawOutcome === 'WIN_O' || rawOutcome === 'DRAW'
      ? rawOutcome
      : 'PLAYING';

  const winnerMark: PlayerMark | null =
    outcome === 'WIN_X' ? 'X' : outcome === 'WIN_O' ? 'O' : null;
  const isDraw = outcome === 'DRAW';
  const winnerUid =
    typeof raw.winnerUid === 'string' && raw.winnerUid.trim()
      ? raw.winnerUid
      : winnerMark === 'X'
        ? hostUid || null
        : winnerMark === 'O'
          ? guestUid
          : null;

  const moveCount =
    typeof raw.moveCount === 'number' && Number.isInteger(raw.moveCount)
      ? Math.min(9, Math.max(0, raw.moveCount))
      : board.filter((c) => c !== null).length;

  return {
    roomCode: roomCode.toUpperCase(),
    hostUid,
    hostName: sanitizeFirestoreName(
      typeof raw.hostName === 'string' ? raw.hostName : null,
      'Player 1'
    ),
    guestUid,
    guestName:
      typeof raw.guestName === 'string' && raw.guestName.trim()
        ? sanitizeFirestoreName(raw.guestName, 'Player 2')
        : null,
    publicRoom: Boolean(raw.publicRoom),
    status,
    board,
    currentTurn,
    outcome,
    winnerUid,
    winnerMark,
    winningLine: decodeWinningLineFromString(raw.winningLine),
    isDraw,
    moveCount,
    memberUids,
    createdAtMs: extractTimestampMs(raw.createdAt),
    updatedAtMs: extractTimestampMs(raw.updatedAt),
  };
}

export function normalizeMatchFromFirestore(
  id: string,
  raw: Record<string, unknown>
): MatchRecord | null {
  const mode = fromFirestoreCategory(raw.categoryName ?? raw.mode);
  const difficulty = fromFirestoreDifficulty(raw.difficultyName ?? raw.difficulty);
  const humanSymbol: PlayerMark =
    raw.humanSymbol === 'O' || raw.playerMark === 'O' ? 'O' : 'X';

  const outcomeName =
    raw.outcomeName === 'WIN_X' || raw.outcomeName === 'WIN_O' || raw.outcomeName === 'DRAW'
      ? raw.outcomeName
      : null;

  const outcome: MatchOutcome = outcomeName
    ? outcomeNameToPlayerOutcome(outcomeName, humanSymbol)
    : raw.outcome === 'win' || raw.outcome === 'loss' || raw.outcome === 'draw'
      ? raw.outcome
      : 'draw';

  const winnerMark: PlayerMark | null =
    outcomeName === 'WIN_X'
      ? 'X'
      : outcomeName === 'WIN_O'
        ? 'O'
        : outcomeName === 'DRAW'
          ? null
          : raw.winnerMark === 'X' || raw.winnerMark === 'O'
            ? raw.winnerMark
            : null;

  const movesCount =
    typeof raw.moveCount === 'number'
      ? raw.moveCount
      : typeof raw.movesCount === 'number'
        ? raw.movesCount
        : 0;
  const durationSec =
    typeof raw.durationSeconds === 'number'
      ? raw.durationSeconds
      : typeof raw.durationSec === 'number'
        ? raw.durationSec
        : 1;

  const categoryName: FirestoreCategoryName =
    mode === 'online' ? 'ONLINE' : mode === 'local_2p' ? 'TWO_PLAYER' : 'VS_AI';
  const difficultyName: FirestoreDifficultyName =
    difficulty === 'easy'
      ? 'EASY'
      : difficulty === 'medium'
        ? 'MEDIUM'
        : 'OPTIMAL';

  return {
    id,
    mode,
    categoryName,
    difficultyName,
    outcome,
    winnerMark,
    difficulty,
    playerMark: humanSymbol,
    movesCount,
    durationSec,
    timestamp: extractTimestampMs(raw.playedAtMillis ?? raw.timestamp ?? raw.updatedAt),
    boardSnapshot: decodeBoardFromString(raw.boardSnapshot),
    winningLine: decodeWinningLineFromString(raw.winningLine),
  };
}

export function computeOnlineStatsFromMatches(matches: readonly MatchRecord[]): OnlineStats {
  let wins = 0;
  let draws = 0;
  let losses = 0;
  for (const m of matches) {
    if (m.mode !== 'online' && m.categoryName !== 'ONLINE') continue;
    if (m.outcome === 'win') wins++;
    else if (m.outcome === 'draw') draws++;
    else losses++;
  }
  return { wins, draws, losses };
}

export function formatFirebaseError(error: unknown, language: Language): string {
  const code =
    error && typeof error === 'object' && 'code' in error
      ? String((error as { code: unknown }).code)
      : '';
  const message =
    error instanceof Error ? error.message : typeof error === 'string' ? error : '';
  const currentHost =
    typeof window !== 'undefined' && window.location?.hostname
      ? window.location.hostname
      : '';

  if (language === 'en') {
    switch (code) {
      case 'auth/popup-blocked':
        return 'Sign-in popup was blocked by your browser. Please allow popups and try again.';
      case 'auth/popup-closed-by-user':
      case 'auth/cancelled-popup-request':
        return 'Sign-in cancelled before completion.';
      case 'auth/unauthorized-domain':
        return currentHost
          ? `Domain "${currentHost}" is not yet in Firebase Authorized domains.`
          : 'This web domain is not yet in Firebase Authorized domains.';
      case 'auth/api-key-not-valid':
      case 'auth/invalid-api-key':
        return 'The Firebase API key may be restricted to Android. Please add a Web app (</>) in Firebase Console.';
      case 'auth/requires-recent-login':
        return 'Please sign in again to confirm permanent account deletion.';
      case 'permission-denied':
        return 'Firestore permission denied. Check your Firestore Security Rules for this account.';
      case 'unavailable':
      case 'deadline-exceeded':
        return 'Could not reach Cloud Firestore right now. Check your internet connection and try again.';
      case 'failed-precondition':
        return 'Firestore query needs an index or precondition before it can run.';
      case 'room-not-found':
        return 'Room code not found. Please double-check the 6-character code.';
      case 'room-full':
        return 'This room is already full or has ended.';
      case 'invalid-room-code':
        return 'Room code must be 6 letters or numbers.';
      case 'not-your-turn':
        return 'Please wait for your opponent to play.';
      case 'cell-occupied':
        return 'That square is already occupied.';
      default:
        return message || 'Could not reach Firebase right now. Please try again.';
    }
  }

  switch (code) {
    case 'auth/popup-blocked':
      return 'Trình duyệt đã chặn cửa sổ đăng nhập Google. Vui lòng cho phép popup rồi thử lại.';
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return 'Bạn đã hủy đăng nhập trước khi hoàn tất.';
    case 'auth/unauthorized-domain':
      return currentHost
        ? `Tên miền "${currentHost}" chưa được thêm vào Authorized domains trong Firebase.`
        : 'Tên miền web này chưa được thêm vào Authorized domains trong Firebase.';
    case 'auth/api-key-not-valid':
    case 'auth/invalid-api-key':
      return 'Khóa API hiện tại đang giới hạn cho Android. Hãy bấm + Add app → </> (Web) trên Firebase Console.';
    case 'auth/requires-recent-login':
      return 'Vui lòng đăng nhập lại Google để xác nhận xóa vĩnh viễn tài khoản.';
    case 'permission-denied':
      return 'Không có quyền truy cập Firestore. Hãy kiểm tra Security Rules cho tài khoản này.';
    case 'unavailable':
    case 'deadline-exceeded':
      return 'Chưa thể kết nối máy chủ Cloud Firestore. Vui lòng kiểm tra mạng và thử lại.';
    case 'failed-precondition':
      return 'Truy vấn Firestore đang thiếu index hoặc điều kiện cần thiết.';
    case 'room-not-found':
      return 'Không tìm thấy mã phòng này. Vui lòng kiểm tra lại 6 ký tự.';
    case 'room-full':
      return 'Phòng này đã đủ 2 người hoặc ván đấu đã kết thúc.';
    case 'invalid-room-code':
      return 'Mã phòng cần đúng 6 ký tự chữ hoặc số.';
    case 'not-your-turn':
      return 'Vui lòng đợi đối thủ đi nước tiếp theo.';
    case 'cell-occupied':
      return 'Ô này đã có quân rồi.';
    default:
      return message || 'Không thể kết nối Firebase lúc này. Vui lòng thử lại.';
  }
}
