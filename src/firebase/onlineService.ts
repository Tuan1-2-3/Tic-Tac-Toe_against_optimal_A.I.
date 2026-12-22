import {
  deleteUser,
  reauthenticateWithPopup,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import {
  canJoinRoom,
  encodeBoardToString,
  encodeWinningLineToString,
  getPlayerMarkInRoom,
  normalizeMatchFromFirestore,
  normalizeOnlineRoomFromFirestore,
  outcomeToOutcomeName,
  sanitizeFirestoreId,
  sanitizeFirestoreName,
  type FirestoreRoomOutcome,
  type OnlineRoom,
  type OnlineUserProfile,
} from '../game/online';
import { checkWinner, getOpponentMark, isBoardFull } from '../game/rules';
import { generateRoomCode, isValidRoomCode } from '../game/stats';
import type { BoardState, MatchRecord, OnlineStats, PlayerMark } from '../game/types';
import { getFirebaseAuth, getFirebaseDb, googleProvider } from './config';

function makeCodeError(code: string, message: string): Error & { code: string } {
  const err = new Error(message) as Error & { code: string };
  err.code = code;
  return err;
}

function clampInt(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, Math.trunc(value)));
}

export async function signInWithGoogle(): Promise<User> {
  const auth = getFirebaseAuth();
  const result = await signInWithPopup(auth, googleProvider);
  await syncUserProfile(result.user);
  return result.user;
}

export async function signOutAccount(): Promise<void> {
  const auth = getFirebaseAuth();
  await signOut(auth);
}

// Matches /users/{userId}/public/profile strict rules (hasOnly + hasAll + immutable createdAt)
export async function syncUserProfile(
  user: User,
  onlineStats?: OnlineStats
): Promise<void> {
  const db = getFirebaseDb();
  const profileRef = doc(db, 'users', user.uid, 'public', 'profile');
  const displayName = sanitizeFirestoreName(
    user.displayName || user.email?.split('@')[0],
    'Player'
  );
  const photoUrl =
    typeof user.photoURL === 'string' &&
    user.photoURL.trim().length > 0 &&
    user.photoURL.length <= 512
      ? user.photoURL.trim()
      : undefined;

  await runTransaction(db, async (tx) => {
    const snap = await tx.get(profileRef);
    const existing = snap.exists() ? snap.data() : null;

    const wins = onlineStats
      ? clampInt(onlineStats.wins, 0, 100000)
      : clampInt(typeof existing?.onlineWins === 'number' ? existing.onlineWins : 0, 0, 100000);
    const draws = onlineStats
      ? clampInt(onlineStats.draws, 0, 100000)
      : clampInt(typeof existing?.onlineDraws === 'number' ? existing.onlineDraws : 0, 0, 100000);
    const losses = onlineStats
      ? clampInt(onlineStats.losses, 0, 100000)
      : clampInt(typeof existing?.onlineLosses === 'number' ? existing.onlineLosses : 0, 0, 100000);

    const payload: Record<string, unknown> = {
      displayName,
      onlineWins: wins,
      onlineDraws: draws,
      onlineLosses: losses,
      createdAt: existing?.createdAt ?? serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (photoUrl) {
      payload.photoUrl = photoUrl;
    } else if (typeof existing?.photoUrl === 'string' && existing.photoUrl.length <= 512) {
      payload.photoUrl = existing.photoUrl;
    }

    tx.set(profileRef, payload);
  });
}

export async function fetchUserProfile(uid: string): Promise<OnlineUserProfile | null> {
  const db = getFirebaseDb();
  const profileRef = doc(db, 'users', uid, 'public', 'profile');
  const snap = await getDoc(profileRef);
  if (!snap.exists()) return null;
  const data = snap.data();
  return {
    uid,
    displayName: sanitizeFirestoreName(
      typeof data.displayName === 'string' ? data.displayName : null,
      'Player'
    ),
    photoUrl:
      typeof data.photoUrl === 'string'
        ? data.photoUrl
        : typeof data.photoURL === 'string'
          ? data.photoURL
          : null,
    onlineWins: clampInt(typeof data.onlineWins === 'number' ? data.onlineWins : 0, 0, 100000),
    onlineDraws: clampInt(typeof data.onlineDraws === 'number' ? data.onlineDraws : 0, 0, 100000),
    onlineLosses: clampInt(typeof data.onlineLosses === 'number' ? data.onlineLosses : 0, 0, 100000),
  };
}

// Matches /users/{userId}/matches/{matchId} strict rules
export async function saveCloudMatch(
  uid: string,
  match: MatchRecord,
  options?: {
    roomCode?: string;
    opponentName?: string | null;
    firstPlayer?: PlayerMark;
  }
): Promise<void> {
  const moveCount = clampInt(match.movesCount, 1, 9);
  if (match.movesCount < 1) return;

  const db = getFirebaseDb();
  const safeMatchId = sanitizeFirestoreId(match.id);
  const matchRef = doc(db, 'users', uid, 'matches', safeMatchId);

  const categoryName =
    match.categoryName ??
    (match.mode === 'online'
      ? 'ONLINE'
      : match.mode === 'local_2p'
        ? 'TWO_PLAYER'
        : 'VS_AI');
  const difficultyName =
    match.difficultyName ??
    (match.difficulty === 'easy'
      ? 'EASY'
      : match.difficulty === 'medium'
        ? 'MEDIUM'
        : 'OPTIMAL');
  const humanSymbol: PlayerMark = match.playerMark === 'O' ? 'O' : 'X';
  const firstPlayer: PlayerMark = options?.firstPlayer === 'O' ? 'O' : 'X';
  const outcomeName = outcomeToOutcomeName(match.outcome, humanSymbol, match.winnerMark);
  const durationSeconds = clampInt(match.durationSec, 0, 86400);
  const boardSnapshot = encodeBoardToString(match.boardSnapshot);
  const winningLine = encodeWinningLineToString(match.winningLine);
  const playedAtMillis = Math.max(1, Math.trunc(match.timestamp || Date.now()));
  const roomCode =
    options?.roomCode && isValidRoomCode(options.roomCode.toUpperCase())
      ? options.roomCode.toUpperCase()
      : undefined;
  const opponentName =
    options?.opponentName && options.opponentName.trim().length > 0
      ? sanitizeFirestoreName(options.opponentName, 'Opponent')
      : undefined;

  await runTransaction(db, async (tx) => {
    const snap = await tx.get(matchRef);
    const existing = snap.exists() ? snap.data() : null;

    const payload: Record<string, unknown> = {
      categoryName,
      difficultyName,
      humanSymbol,
      firstPlayer,
      outcomeName,
      moveCount,
      durationSeconds,
      boardSnapshot,
      playedAtMillis,
      createdAt: existing?.createdAt ?? serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (winningLine) payload.winningLine = winningLine;
    if (roomCode) payload.roomCode = roomCode;
    if (opponentName) payload.opponentName = opponentName;

    tx.set(matchRef, payload);
  });
}

export async function fetchCloudMatches(uid: string, maxItems = 50): Promise<MatchRecord[]> {
  const db = getFirebaseDb();
  const matchesCol = collection(db, 'users', uid, 'matches');
  const q = query(matchesCol, orderBy('playedAtMillis', 'desc'), limit(maxItems));
  const snap = await getDocs(q);
  const items: MatchRecord[] = [];
  snap.forEach((docSnap) => {
    const parsed = normalizeMatchFromFirestore(docSnap.id, docSnap.data());
    if (parsed) items.push(parsed);
  });
  return items;
}

// Matches /rooms/{roomId} strict rules (exact 11 keys on create, NO guestUid, host is always X)
export async function createOnlineRoom(params: {
  uid: string;
  displayName: string;
  publicRoom: boolean;
}): Promise<OnlineRoom> {
  const db = getFirebaseDb();
  const safeName = sanitizeFirestoreName(params.displayName, 'Player 1');

  for (let attempt = 0; attempt < 6; attempt++) {
    const roomCode = generateRoomCode();
    const roomRef = doc(db, 'rooms', roomCode);
    try {
      const created = await runTransaction(db, async (tx) => {
        const snap = await tx.get(roomRef);
        if (snap.exists()) {
          return null;
        }
        const docData = {
          hostUid: params.uid,
          hostName: safeName,
          publicRoom: params.publicRoom,
          status: 'waiting' as const,
          board: '.........',
          currentTurn: 'X' as const,
          outcome: 'PLAYING' as const,
          moveCount: 0,
          memberUids: [params.uid],
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        tx.set(roomRef, docData);
        return normalizeOnlineRoomFromFirestore(roomCode, {
          ...docData,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        });
      });
      if (created) return created;
    } catch (err) {
      const code =
        err && typeof err === 'object' && 'code' in err
          ? String((err as { code: unknown }).code)
          : '';
      if (code === 'permission-denied' || code === 'unauthenticated' || attempt === 5) {
        throw err;
      }
    }
  }
  throw makeCodeError('room-create-failed', 'Unable to allocate unique room code.');
}

// Matches isJoinRoomAction() rule strictly
export async function joinOnlineRoomByCode(params: {
  roomCode: string;
  uid: string;
  displayName: string;
}): Promise<OnlineRoom> {
  const normalizedCode = params.roomCode.trim().toUpperCase();
  if (!isValidRoomCode(normalizedCode)) {
    throw makeCodeError('invalid-room-code', 'Room code must be 6 characters.');
  }

  const db = getFirebaseDb();
  const roomRef = doc(db, 'rooms', normalizedCode);
  const safeName = sanitizeFirestoreName(params.displayName, 'Player 2');

  return runTransaction(db, async (tx) => {
    const snap = await tx.get(roomRef);
    if (!snap.exists()) {
      throw makeCodeError('room-not-found', 'Room does not exist.');
    }
    const existing = normalizeOnlineRoomFromFirestore(normalizedCode, snap.data());
    if (!canJoinRoom(existing, params.uid)) {
      throw makeCodeError('room-full', 'Room is full or ended.');
    }
    // Re-join existing room if already a member
    if (existing.hostUid === params.uid || existing.guestUid === params.uid) {
      return existing;
    }
    const nextMemberUids = [existing.hostUid, params.uid];
    tx.update(roomRef, {
      guestUid: params.uid,
      guestName: safeName,
      memberUids: nextMemberUids,
      status: 'playing',
      updatedAt: serverTimestamp(),
    });
    return {
      ...existing,
      guestUid: params.uid,
      guestName: safeName,
      memberUids: nextMemberUids,
      status: 'playing',
      updatedAtMs: Date.now(),
    };
  });
}

// Matches allow list rule strictly: status == 'waiting' && publicRoom == true
export async function findAndJoinPublicRoom(params: {
  uid: string;
  displayName: string;
}): Promise<OnlineRoom> {
  const db = getFirebaseDb();
  const roomsCol = collection(db, 'rooms');
  const q = query(
    roomsCol,
    where('publicRoom', '==', true),
    where('status', '==', 'waiting'),
    limit(20)
  );
  const snap = await getDocs(q);

  for (const docSnap of snap.docs) {
    const candidate = normalizeOnlineRoomFromFirestore(docSnap.id, docSnap.data());
    if (candidate.status !== 'waiting' || candidate.hostUid === params.uid) {
      continue;
    }
    if (!canJoinRoom(candidate, params.uid)) {
      continue;
    }
    try {
      return await joinOnlineRoomByCode({
        roomCode: candidate.roomCode,
        uid: params.uid,
        displayName: params.displayName,
      });
    } catch {
      // Another player may have grabbed this room first; try next candidate
    }
  }

  return createOnlineRoom({
    uid: params.uid,
    displayName: params.displayName,
    publicRoom: true,
  });
}

// Matches allow list rule strictly: status == 'waiting' && publicRoom == true
export function subscribePublicWaitingRooms(
  onUpdate: (rooms: OnlineRoom[]) => void,
  onError?: (err: unknown) => void
): Unsubscribe {
  const db = getFirebaseDb();
  const roomsCol = collection(db, 'rooms');
  const q = query(
    roomsCol,
    where('publicRoom', '==', true),
    where('status', '==', 'waiting'),
    limit(24)
  );
  return onSnapshot(
    q,
    (snap) => {
      const rooms: OnlineRoom[] = [];
      snap.forEach((docSnap) => {
        const room = normalizeOnlineRoomFromFirestore(docSnap.id, docSnap.data());
        if (room.status === 'waiting') {
          rooms.push(room);
        }
      });
      rooms.sort((a, b) => b.createdAtMs - a.createdAtMs);
      onUpdate(rooms);
    },
    (err) => {
      if (onError) onError(err);
    }
  );
}

export function subscribeOnlineRoom(
  roomCode: string,
  onUpdate: (room: OnlineRoom | null) => void,
  onError?: (err: unknown) => void
): Unsubscribe {
  const db = getFirebaseDb();
  const roomRef = doc(db, 'rooms', roomCode.toUpperCase());
  return onSnapshot(
    roomRef,
    (snap) => {
      if (!snap.exists()) {
        onUpdate(null);
        return;
      }
      onUpdate(normalizeOnlineRoomFromFirestore(snap.id, snap.data()));
    },
    (err) => {
      if (onError) onError(err);
    }
  );
}

// Matches isRoomMoveAction() rule strictly
export async function submitOnlineMove(params: {
  roomCode: string;
  uid: string;
  cellIndex: number;
}): Promise<void> {
  if (params.cellIndex < 0 || params.cellIndex > 8) return;
  const db = getFirebaseDb();
  const roomRef = doc(db, 'rooms', params.roomCode.toUpperCase());

  await runTransaction(db, async (tx) => {
    const snap = await tx.get(roomRef);
    if (!snap.exists()) {
      throw makeCodeError('room-not-found', 'Room not found.');
    }
    const room = normalizeOnlineRoomFromFirestore(params.roomCode, snap.data());
    if (room.status !== 'playing') {
      throw makeCodeError('room-full', 'Match is not active.');
    }
    const myMark = getPlayerMarkInRoom(room, params.uid);
    if (!myMark || myMark !== room.currentTurn) {
      throw makeCodeError('not-your-turn', 'Wait for your turn.');
    }
    if (room.board[params.cellIndex] !== null) {
      throw makeCodeError('cell-occupied', 'Square already occupied.');
    }

    const nextBoard: BoardState = room.board.map((val, idx) =>
      idx === params.cellIndex ? myMark : val
    );
    const win = checkWinner(nextBoard);
    const draw = win === null && isBoardFull(nextBoard);
    const nextOutcome: FirestoreRoomOutcome = win
      ? win.winner === 'X'
        ? 'WIN_X'
        : 'WIN_O'
      : draw
        ? 'DRAW'
        : 'PLAYING';

    const updates: Record<string, unknown> = {
      board: encodeBoardToString(nextBoard),
      currentTurn: win || draw ? room.currentTurn : getOpponentMark(myMark),
      status: win || draw ? 'finished' : 'playing',
      outcome: nextOutcome,
      moveCount: room.moveCount + 1,
      updatedAt: serverTimestamp(),
    };

    if (win) {
      const winnerUid = win.winner === 'X' ? room.hostUid : room.guestUid;
      if (winnerUid) {
        updates.winnerUid = winnerUid;
      }
      const encodedLine = encodeWinningLineToString(win.line);
      if (encodedLine) {
        updates.winningLine = encodedLine;
      }
    }

    tx.update(roomRef, updates);
  });
}

// Matches allow delete (host & waiting) and isAbandonRoomAction() (waiting/playing only)
export async function leaveOnlineRoom(params: {
  roomCode: string;
  uid: string;
}): Promise<void> {
  const db = getFirebaseDb();
  const roomRef = doc(db, 'rooms', params.roomCode.toUpperCase());

  const snap = await getDoc(roomRef);
  if (!snap.exists()) return;
  const room = normalizeOnlineRoomFromFirestore(params.roomCode, snap.data());

  if (room.status === 'waiting' && room.hostUid === params.uid) {
    await deleteDoc(roomRef);
    return;
  }

  if (
    room.memberUids.includes(params.uid) &&
    (room.status === 'waiting' || room.status === 'playing')
  ) {
    const updates: Record<string, unknown> = {
      status: 'abandoned',
      updatedAt: serverTimestamp(),
    };
    if (room.status === 'playing') {
      const opponentUid = room.memberUids.find((m) => m !== params.uid);
      if (opponentUid) {
        updates.winnerUid = opponentUid;
      }
    }
    await updateDoc(roomRef, updates);
  }
}

export async function deleteAccountAndData(user: User): Promise<void> {
  const db = getFirebaseDb();
  const matchesCol = collection(db, 'users', user.uid, 'matches');
  const matchesSnap = await getDocs(matchesCol);

  if (!matchesSnap.empty) {
    const docs = matchesSnap.docs;
    for (let i = 0; i < docs.length; i += 400) {
      const batch = writeBatch(db);
      for (const d of docs.slice(i, i + 400)) {
        batch.delete(d.ref);
      }
      await batch.commit();
    }
  }

  try {
    await deleteDoc(doc(db, 'users', user.uid, 'public', 'profile'));
  } catch {
    // Ignore if profile doc was already removed
  }

  try {
    await deleteUser(user);
  } catch (err) {
    const code =
      err && typeof err === 'object' && 'code' in err
        ? String((err as { code: unknown }).code)
        : '';
    if (code === 'auth/requires-recent-login') {
      await reauthenticateWithPopup(user, googleProvider);
      await deleteUser(user);
      return;
    }
    throw err;
  }
}
