import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Brain,
  Copy,
  Check,
  Lightbulb,
  LogOut,
  RotateCcw,
  Settings,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { GameBoard } from './components/GameBoard';
import { LanguageToggle } from './components/LanguageToggle';
import { MarkIcon } from './components/MarkIcon';
import { MatchReplayModal } from './components/MatchReplayModal';
import { OfflineIndicator } from './components/OfflineIndicator';
import { OnlineLobbyPanel } from './components/OnlineLobbyPanel';
import { OnlineMatchIntroModal } from './components/OnlineMatchIntroModal';
import { PWAInstallButton } from './components/PWAInstallButton';
import { RoundSummaryModal } from './components/RoundSummaryModal';
import { SettingsScreen } from './components/SettingsScreen';
import { StatsPanel } from './components/StatsPanel';
import { TitleScreen } from './components/TitleScreen';
import { VictoryParticles } from './components/VictoryParticles';
import { getFirebaseAuth, reconnectFirebaseDb } from './firebase/config';
import {
  createOnlineRoom,
  deleteAccountAndData,
  fetchCloudMatches,
  fetchUserProfile,
  findAndJoinPublicRoom,
  joinOnlineRoomByCode,
  leaveOnlineRoom,
  saveCloudMatch,
  signInWithGoogle,
  signOutAccount,
  submitOnlineMove,
  subscribeOnlineRoom,
  subscribePublicWaitingRooms,
  syncUserProfile,
} from './firebase/onlineService';
import { analyzeBoardForPlayer, chooseAiMove, describeMoveReason } from './game/ai';
import { getTranslations, isValidLanguage } from './game/i18n';
import {
  computeBoardDiffIndex,
  computeOnlineStatsFromMatches,
  formatFirebaseError,
  getPlayerMarkInRoom,
  isUsersTurnInRoom,
  sanitizeFirestoreName,
  type OnlineRoom,
} from './game/online';
import {
  checkWinner,
  createEmptyBoard,
  getCellLabel,
  getOpponentMark,
  isBoardFull,
} from './game/rules';
import {
  createEmptyOnlineStats,
  createInitialStats,
  createLocal2PStats,
  getDifficultyLabel,
  isValidPlayMode,
  loadLocal2PStats,
  loadStoredStats,
  PREFS_STORAGE_KEY,
  recordLocal2PMatch,
  recordMatchResult,
  saveLocal2PStats,
  saveStoredStats,
  toFirestoreCategoryName,
  toFirestoreDifficultyName,
} from './game/stats';
import {
  getThemeMetaColor,
  isValidDisplayMode,
  migrateLegacyThemePreference,
  resolveEffectiveDisplayMode,
} from './game/themes';
import type {
  AiMoveDecision,
  BoardState,
  BoardTheme,
  Difficulty,
  DisplayMode,
  GameScreenState,
  GameStats,
  Language,
  Local2PStats,
  MatchOutcome,
  MatchRecord,
  OnlineStats,
  PlayMode,
  PlayerMark,
  WinResult,
} from './game/types';
import { triggerHaptic } from './utils/haptics';
import {
  playBlockedSound,
  playDrawSound,
  playLossSound,
  playMoveSound,
  playWinSound,
} from './utils/sound';

const THEME_HINT_STORAGE_KEY = 'ttt_theme_hint_dismissed_v1';

function loadThemeHintVisible(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(THEME_HINT_STORAGE_KEY) !== '1';
  } catch {
    return false;
  }
}

interface SavedPreferences {
  playMode: PlayMode;
  difficulty: Difficulty;
  playerMark: PlayerMark;
  firstTurn2P: PlayerMark;
  theme: BoardTheme;
  displayMode: DisplayMode;
  language: Language;
  muted: boolean;
  hapticsEnabled: boolean;
}

function loadPreferences(): SavedPreferences {
  const defaults: SavedPreferences = {
    playMode: 'solo_ai',
    difficulty: 'unbeatable',
    playerMark: 'X',
    firstTurn2P: 'X',
    theme: 'default',
    displayMode: 'auto',
    language: 'vi',
    muted: false,
    hapticsEnabled: true,
  };
  if (typeof window === 'undefined') return defaults;
  try {
    const raw = window.localStorage.getItem(PREFS_STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<SavedPreferences> & {
      playMode?: unknown;
      theme?: unknown;
      displayMode?: unknown;
    };

    const migrated = migrateLegacyThemePreference(parsed.theme);
    const resolvedDisplayMode = isValidDisplayMode(parsed.displayMode)
      ? parsed.displayMode
      : migrated.displayMode ?? defaults.displayMode;

    const resolvedPlayMode: PlayMode = isValidPlayMode(parsed.playMode)
      ? parsed.playMode
      : parsed.playMode === 'tournament'
        ? 'solo_ai'
        : defaults.playMode;

    return {
      playMode: resolvedPlayMode,
      difficulty:
        parsed.difficulty === 'easy' ||
        parsed.difficulty === 'medium' ||
        parsed.difficulty === 'unbeatable'
          ? parsed.difficulty
          : defaults.difficulty,
      playerMark: parsed.playerMark === 'O' ? 'O' : 'X',
      firstTurn2P: parsed.firstTurn2P === 'O' ? 'O' : 'X',
      theme: migrated.theme,
      displayMode: resolvedDisplayMode,
      language: isValidLanguage(parsed.language) ? parsed.language : defaults.language,
      muted: Boolean(parsed.muted),
      hapticsEnabled:
        typeof parsed.hapticsEnabled === 'boolean'
          ? parsed.hapticsEnabled
          : defaults.hapticsEnabled,
    };
  } catch {
    return defaults;
  }
}

function savePreferences(prefs: SavedPreferences): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota errors
  }
}

function readSystemPrefersDark(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

function checkAutostartParam(): boolean {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  return params.get('autostart') === '1';
}

export default function App() {
  const initialPrefs = useMemo(() => loadPreferences(), []);
  const autostart = useMemo(() => checkAutostartParam(), []);

  const [screenState, setScreenState] = useState<GameScreenState>(
    autostart ? 'playing' : 'title'
  );
  const [playMode, setPlayMode] = useState<PlayMode>(initialPrefs.playMode);
  const [difficulty, setDifficulty] = useState<Difficulty>(initialPrefs.difficulty);
  const [playerMark, setPlayerMark] = useState<PlayerMark>(initialPrefs.playerMark);
  const [firstTurn2P, setFirstTurn2P] = useState<PlayerMark>(initialPrefs.firstTurn2P);
  const [theme, setTheme] = useState<BoardTheme>(initialPrefs.theme);
  const [displayMode, setDisplayMode] = useState<DisplayMode>(initialPrefs.displayMode);
  const [systemPrefersDark, setSystemPrefersDark] = useState<boolean>(() =>
    readSystemPrefersDark()
  );
  const [language, setLanguage] = useState<Language>(initialPrefs.language);
  const [muted, setMuted] = useState<boolean>(initialPrefs.muted);
  const [hapticsEnabled, setHapticsEnabled] = useState<boolean>(initialPrefs.hapticsEnabled);

  const [board, setBoard] = useState<BoardState>(() => createEmptyBoard());
  const [currentTurn, setCurrentTurn] = useState<PlayerMark>('X');
  const [lastMoveIndex, setLastMoveIndex] = useState<number | null>(null);
  const [lastAiDecision, setLastAiDecision] = useState<AiMoveDecision | null>(null);
  const [isAiThinking, setIsAiThinking] = useState<boolean>(false);
  const [showHints, setShowHints] = useState<boolean>(false);

  const [winResult, setWinResult] = useState<WinResult | null>(null);
  const [isDraw, setIsDraw] = useState<boolean>(false);
  const [lastMatchRecord, setLastMatchRecord] = useState<MatchRecord | null>(null);
  const [isSummaryModalOpen, setIsSummaryModalOpen] = useState<boolean>(false);
  const [shakeTrigger, setShakeTrigger] = useState<number>(0);
  const [invalidCellIndex, setInvalidCellIndex] = useState<number | null>(null);
  const [victoryBurstKey, setVictoryBurstKey] = useState<number>(0);

  const [stats, setStats] = useState<GameStats>(() => loadStoredStats());
  const [local2PStats, setLocal2PStats] = useState<Local2PStats>(() => loadLocal2PStats());
  const [replayMatch, setReplayMatch] = useState<MatchRecord | null>(null);

  // Firebase Auth & Real-Time Online State
  const [onlineUser, setOnlineUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const [syncingCloud, setSyncingCloud] = useState<boolean>(false);
  const [onlineStats, setOnlineStats] = useState<OnlineStats>(() => createEmptyOnlineStats());
  const [publicRooms, setPublicRooms] = useState<OnlineRoom[]>([]);
  const [activeRoomCode, setActiveRoomCode] = useState<string | null>(null);
  const [activeRoom, setActiveRoom] = useState<OnlineRoom | null>(null);
  const [onlineLastMoveIndex, setOnlineLastMoveIndex] = useState<number | null>(null);
  const [lastOnlineMatchRecord, setLastOnlineMatchRecord] = useState<MatchRecord | null>(null);
  const [isOnlineSummaryOpen, setIsOnlineSummaryOpen] = useState<boolean>(false);
  const [isOnlineIntroOpen, setIsOnlineIntroOpen] = useState<boolean>(false);
  const [onlineBusy, setOnlineBusy] = useState<boolean>(false);
  const [onlineError, setOnlineError] = useState<string | null>(null);
  const [copiedActiveRoom, setCopiedActiveRoom] = useState<boolean>(false);
  const [isNetworkOnline, setIsNetworkOnline] = useState<boolean>(() =>
    typeof navigator === 'undefined' ? true : navigator.onLine
  );
  const [showThemeHint, setShowThemeHint] = useState<boolean>(() => loadThemeHintVisible());

  const boardWrapperRef = useRef<HTMLDivElement | null>(null);
  const roundStartRef = useRef<number>(Date.now());
  const onlineRoundStartRef = useRef<number>(Date.now());
  const onlineRecordedKeyRef = useRef<string | null>(null);
  const shownIntroRoomRef = useRef<string | null>(null);
  const prevOnlineBoardRef = useRef<BoardState | null>(null);
  const onlineModalTimerRef = useRef<number | null>(null);
  const aiTimerRef = useRef<number | null>(null);
  const modalTimerRef = useRef<number | null>(null);
  const invalidCellTimerRef = useRef<number | null>(null);
  const roundRecordedRef = useRef<boolean>(false);
  const previousScreenRef = useRef<GameScreenState>('title');
  const languageRef = useRef<Language>(language);
  const mutedRef = useRef<boolean>(muted);
  const hapticsRef = useRef<boolean>(hapticsEnabled);
  const onlineUserRef = useRef<User | null>(null);

  useEffect(() => {
    languageRef.current = language;
  }, [language]);

  useEffect(() => {
    mutedRef.current = muted;
  }, [muted]);

  useEffect(() => {
    hapticsRef.current = hapticsEnabled;
  }, [hapticsEnabled]);

  useEffect(() => {
    onlineUserRef.current = onlineUser;
  }, [onlineUser]);

  // Listen to OS color-scheme changes for DisplayMode 'auto'
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (event: MediaQueryListEvent) => {
      setSystemPrefersDark(event.matches);
    };
    setSystemPrefersDark(mq.matches);
    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', onChange);
      return () => mq.removeEventListener('change', onChange);
    }
    mq.addListener(onChange);
    return () => mq.removeListener(onChange);
  }, []);

  const refreshCloudData = useCallback(async (user: User) => {
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      return;
    }
    setSyncingCloud(true);
    try {
      const [profile, cloudMatches] = await Promise.all([
        fetchUserProfile(user.uid),
        fetchCloudMatches(user.uid, 50),
      ]);
      const fromMatches = computeOnlineStatsFromMatches(cloudMatches);
      const nextOnlineStats: OnlineStats = profile
        ? {
            wins: Math.max(profile.onlineWins, fromMatches.wins),
            draws: Math.max(profile.onlineDraws, fromMatches.draws),
            losses: Math.max(profile.onlineLosses, fromMatches.losses),
          }
        : fromMatches;
      setOnlineStats(nextOnlineStats);

      const desiredDisplayName = sanitizeFirestoreName(
        user.displayName || user.email?.split('@')[0],
        'Player'
      );
      const needsProfileSync =
        !profile ||
        profile.displayName !== desiredDisplayName ||
        profile.onlineWins !== nextOnlineStats.wins ||
        profile.onlineDraws !== nextOnlineStats.draws ||
        profile.onlineLosses !== nextOnlineStats.losses;

      if (needsProfileSync) {
        await syncUserProfile(user, nextOnlineStats);
      }
    } catch {
      // Leave local state intact if offline or rules deny read
    } finally {
      setSyncingCloud(false);
    }
  }, []);

  // Track browser online/offline state and reset Firestore backoff immediately on reconnect
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleOnline = () => {
      setIsNetworkOnline(true);
      setOnlineError(null);
      void reconnectFirebaseDb().then(() => {
        if (onlineUser) {
          void refreshCloudData(onlineUser);
        }
      });
    };
    const handleOffline = () => {
      setIsNetworkOnline(false);
    };
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [onlineUser, refreshCloudData]);

  // Subscribe to Firebase Auth state
  useEffect(() => {
    let unsub: (() => void) | undefined;
    try {
      const auth = getFirebaseAuth();
      unsub = onAuthStateChanged(
        auth,
        (user) => {
          setOnlineUser(user);
          setAuthLoading(false);
          if (user) {
            void refreshCloudData(user);
          } else {
            setOnlineStats(createEmptyOnlineStats());
            setActiveRoomCode(null);
            setActiveRoom(null);
          }
        },
        (err) => {
          setAuthLoading(false);
          setAuthError(formatFirebaseError(err, languageRef.current));
        }
      );
    } catch (err) {
      setAuthLoading(false);
      setAuthError(formatFirebaseError(err, languageRef.current));
    }
    return () => {
      if (unsub) unsub();
    };
  }, [refreshCloudData]);

  // Subscribe to waiting public rooms while in Online mode & signed in & not in active room
  useEffect(() => {
    if (playMode !== 'online' || !onlineUser || activeRoomCode || !isNetworkOnline) {
      setPublicRooms([]);
      return;
    }
    const unsub = subscribePublicWaitingRooms(
      (rooms) => {
        setPublicRooms(rooms);
        setOnlineError(null);
      },
      (err) => setOnlineError(formatFirebaseError(err, languageRef.current))
    );
    return () => unsub();
  }, [playMode, onlineUser, activeRoomCode, isNetworkOnline]);

  // Subscribe to active online room in real time
  useEffect(() => {
    if (!activeRoomCode) {
      if (onlineModalTimerRef.current !== null) {
        window.clearTimeout(onlineModalTimerRef.current);
        onlineModalTimerRef.current = null;
      }
      setActiveRoom(null);
      setOnlineLastMoveIndex(null);
      setLastOnlineMatchRecord(null);
      setIsOnlineSummaryOpen(false);
      setIsOnlineIntroOpen(false);
      prevOnlineBoardRef.current = null;
      return;
    }
    if (!isNetworkOnline) {
      return;
    }
    const unsub = subscribeOnlineRoom(
      activeRoomCode,
      (room) => {
        setOnlineError(null);
        if (!room) {
          setActiveRoom(null);
          setActiveRoomCode(null);
          setOnlineLastMoveIndex(null);
          setLastOnlineMatchRecord(null);
          setIsOnlineSummaryOpen(false);
          setIsOnlineIntroOpen(false);
          prevOnlineBoardRef.current = null;
          return;
        }
        const diff = computeBoardDiffIndex(prevOnlineBoardRef.current, room.board);
        if (diff !== null) {
          setOnlineLastMoveIndex(diff);
        } else if (room.moveCount === 0) {
          setOnlineLastMoveIndex(null);
        }
        prevOnlineBoardRef.current = room.board;
        setActiveRoom(room);
      },
      (err) => setOnlineError(formatFirebaseError(err, languageRef.current))
    );
    return () => unsub();
  }, [activeRoomCode, isNetworkOnline]);

  // Show pre-match matchup intro once when a fresh online room enters playing state
  useEffect(() => {
    if (!activeRoom || !onlineUser) return;
    if (
      activeRoom.status === 'playing' &&
      activeRoom.moveCount === 0 &&
      activeRoom.guestUid &&
      shownIntroRoomRef.current !== activeRoom.roomCode
    ) {
      shownIntroRoomRef.current = activeRoom.roomCode;
      setIsOnlineIntroOpen(true);
      playMoveSound(true, mutedRef.current);
      triggerHaptic('move', hapticsRef.current);
      return;
    }
    if (activeRoom.status !== 'playing' || activeRoom.moveCount > 0) {
      setIsOnlineIntroOpen(false);
    }
  }, [activeRoom, onlineUser]);

  // Record finished online match once per completed round & trigger celebratory FX
  useEffect(() => {
    if (!activeRoom || !onlineUser) return;
    if (activeRoom.status === 'playing') {
      if (activeRoom.board.every((c) => c === null)) {
        onlineRoundStartRef.current = Date.now();
        onlineRecordedKeyRef.current = null;
        setVictoryBurstKey(0);
      }
      return;
    }
    if (activeRoom.status !== 'finished') return;

    const roundKey = `${activeRoom.roomCode}-${activeRoom.board.join('')}`;
    if (onlineRecordedKeyRef.current === roundKey) return;
    onlineRecordedKeyRef.current = roundKey;

    const myMark = getPlayerMarkInRoom(activeRoom, onlineUser.uid);
    if (!myMark) return;

    const outcome: MatchOutcome = activeRoom.isDraw
      ? 'draw'
      : activeRoom.winnerMark === myMark
        ? 'win'
        : 'loss';

    if (outcome === 'win') {
      playWinSound(mutedRef.current);
      triggerHaptic('win', hapticsRef.current);
      setVictoryBurstKey((prev) => prev + 1);
    } else if (outcome === 'draw') {
      playDrawSound(mutedRef.current);
      triggerHaptic('draw', hapticsRef.current);
    } else {
      playLossSound(mutedRef.current);
      triggerHaptic('loss', hapticsRef.current);
    }

    const movesCount = activeRoom.board.filter((c) => c !== null).length;
    const durationSec = Math.max(
      1,
      Math.round((Date.now() - onlineRoundStartRef.current) / 1000)
    );
    const record: MatchRecord = {
      id: `online-${activeRoom.roomCode}-${Date.now()}`,
      mode: 'online',
      categoryName: 'ONLINE',
      difficultyName: 'OPTIMAL',
      outcome,
      winnerMark: activeRoom.winnerMark,
      difficulty: 'unbeatable',
      playerMark: myMark,
      movesCount,
      durationSec,
      timestamp: Date.now(),
      boardSnapshot: [...activeRoom.board],
      winningLine: activeRoom.winningLine,
    };

    setLastOnlineMatchRecord(record);
    if (onlineModalTimerRef.current !== null) {
      window.clearTimeout(onlineModalTimerRef.current);
    }
    onlineModalTimerRef.current = window.setTimeout(() => {
      setIsOnlineSummaryOpen(true);
    }, 420);

    setOnlineStats((prev) => {
      const next: OnlineStats = {
        wins: prev.wins + (outcome === 'win' ? 1 : 0),
        draws: prev.draws + (outcome === 'draw' ? 1 : 0),
        losses: prev.losses + (outcome === 'loss' ? 1 : 0),
      };
      void syncUserProfile(onlineUser, next).catch(() => {});
      return next;
    });
    const opponentDisplay =
      activeRoom.hostUid === onlineUser.uid ? activeRoom.guestName : activeRoom.hostName;
    void saveCloudMatch(onlineUser.uid, record, {
      roomCode: activeRoom.roomCode,
      opponentName: opponentDisplay,
      firstPlayer: 'X',
    }).catch(() => {});
  }, [activeRoom, onlineUser]);

  const effectiveMode = resolveEffectiveDisplayMode(displayMode, systemPrefersDark);
  const is2P = playMode === 'local_2p';
  const isOnline = playMode === 'online';
  const isOnlinePlayingOrFinished =
    isOnline && activeRoom !== null && (activeRoom.status === 'playing' || activeRoom.status === 'finished');
  const aiMark = getOpponentMark(playerMark);
  const isGameOver = winResult !== null || isDraw;
  const isPlayerTurn =
    screenState === 'playing' &&
    !isOnline &&
    !isGameOver &&
    (is2P || currentTurn === playerMark);

  // Sync palette + light/dark mode to documentElement and PWA theme-color meta tag
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.dataset.mode = effectiveMode;
    if (effectiveMode === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', getThemeMetaColor(theme, effectiveMode));
    }
  }, [theme, effectiveMode]);

  // Sync document language and title
  useEffect(() => {
    const bundle = getTranslations(language);
    document.documentElement.lang = language;
    document.title = bundle.pageTitle;
  }, [language]);

  // Sync game state to document.body.dataset.state
  useEffect(() => {
    if (screenState === 'title') {
      document.body.dataset.state = 'title';
    } else if (screenState === 'settings') {
      document.body.dataset.state = 'settings';
    } else if (isGameOver || activeRoom?.status === 'finished') {
      document.body.dataset.state = 'gameover';
    } else {
      document.body.dataset.state = 'playing';
    }
  }, [screenState, isGameOver, activeRoom?.status]);

  // Persist user preferences
  useEffect(() => {
    savePreferences({
      playMode,
      difficulty,
      playerMark,
      firstTurn2P,
      theme,
      displayMode,
      language,
      muted,
      hapticsEnabled,
    });
  }, [
    playMode,
    difficulty,
    playerMark,
    firstTurn2P,
    theme,
    displayMode,
    language,
    muted,
    hapticsEnabled,
  ]);

  useEffect(() => {
    saveStoredStats(stats);
  }, [stats]);

  useEffect(() => {
    saveLocal2PStats(local2PStats);
  }, [local2PStats]);

  const clearPendingTimers = useCallback(() => {
    if (aiTimerRef.current !== null) {
      window.clearTimeout(aiTimerRef.current);
      aiTimerRef.current = null;
    }
    if (modalTimerRef.current !== null) {
      window.clearTimeout(modalTimerRef.current);
      modalTimerRef.current = null;
    }
    if (invalidCellTimerRef.current !== null) {
      window.clearTimeout(invalidCellTimerRef.current);
      invalidCellTimerRef.current = null;
    }
  }, []);

  const triggerBoardShake = useCallback((cellIndex: number | null) => {
    setShakeTrigger((prev) => prev + 1);
    playBlockedSound(mutedRef.current);
    triggerHaptic('invalid', hapticsRef.current);
    if (invalidCellTimerRef.current !== null) {
      window.clearTimeout(invalidCellTimerRef.current);
      invalidCellTimerRef.current = null;
    }
    if (cellIndex !== null) {
      setInvalidCellIndex(cellIndex);
      invalidCellTimerRef.current = window.setTimeout(() => {
        setInvalidCellIndex(null);
      }, 270);
    } else {
      setInvalidCellIndex(null);
    }
  }, []);

  useEffect(() => {
    return () => clearPendingTimers();
  }, [clearPendingTimers]);

  // Auth & Online handlers
  const handleSignIn = useCallback(async () => {
    setAuthError(null);
    setOnlineError(null);
    setOnlineBusy(true);
    try {
      const user = await signInWithGoogle();
      setOnlineUser(user);
      await refreshCloudData(user);
    } catch (err) {
      setAuthError(formatFirebaseError(err, languageRef.current));
    } finally {
      setOnlineBusy(false);
    }
  }, [refreshCloudData]);

  const handleSignOut = useCallback(async () => {
    setAuthError(null);
    setOnlineError(null);
    if (activeRoomCode && onlineUser) {
      try {
        await leaveOnlineRoom({ roomCode: activeRoomCode, uid: onlineUser.uid });
      } catch {
        // Ignore leave errors during sign-out
      }
    }
    setActiveRoomCode(null);
    setActiveRoom(null);
    await signOutAccount();
  }, [activeRoomCode, onlineUser]);

  const handleDeleteAccount = useCallback(async (): Promise<boolean> => {
    if (!onlineUser) return false;
    setAuthError(null);
    try {
      if (activeRoomCode) {
        await leaveOnlineRoom({ roomCode: activeRoomCode, uid: onlineUser.uid }).catch(() => {});
      }
      await deleteAccountAndData(onlineUser);
      setActiveRoomCode(null);
      setActiveRoom(null);
      setOnlineStats(createEmptyOnlineStats());
      return true;
    } catch (err) {
      setAuthError(formatFirebaseError(err, languageRef.current));
      return false;
    }
  }, [activeRoomCode, onlineUser]);

  const handleQuickMatch = useCallback(async () => {
    if (!onlineUser) return;
    setOnlineError(null);
    setOnlineBusy(true);
    try {
      const room = await findAndJoinPublicRoom({
        uid: onlineUser.uid,
        displayName: onlineUser.displayName || onlineUser.email?.split('@')[0] || 'Player',
      });
      onlineRoundStartRef.current = Date.now();
      onlineRecordedKeyRef.current = null;
      setActiveRoom(room);
      setActiveRoomCode(room.roomCode);
    } catch (err) {
      setOnlineError(formatFirebaseError(err, languageRef.current));
    } finally {
      setOnlineBusy(false);
    }
  }, [onlineUser]);

  const handleCreateRoom = useCallback(
    async (publicRoom: boolean) => {
      if (!onlineUser) return;
      setOnlineError(null);
      setOnlineBusy(true);
      try {
        const room = await createOnlineRoom({
          uid: onlineUser.uid,
          displayName: onlineUser.displayName || onlineUser.email?.split('@')[0] || 'Player',
          publicRoom,
        });
        onlineRoundStartRef.current = Date.now();
        onlineRecordedKeyRef.current = null;
        setActiveRoom(room);
        setActiveRoomCode(room.roomCode);
      } catch (err) {
        setOnlineError(formatFirebaseError(err, languageRef.current));
      } finally {
        setOnlineBusy(false);
      }
    },
    [onlineUser]
  );

  const handleJoinByCode = useCallback(
    async (roomCode: string) => {
      if (!onlineUser) return;
      setOnlineError(null);
      setOnlineBusy(true);
      try {
        const room = await joinOnlineRoomByCode({
          roomCode,
          uid: onlineUser.uid,
          displayName: onlineUser.displayName || onlineUser.email?.split('@')[0] || 'Player',
        });
        onlineRoundStartRef.current = Date.now();
        onlineRecordedKeyRef.current = null;
        setActiveRoom(room);
        setActiveRoomCode(room.roomCode);
      } catch (err) {
        setOnlineError(formatFirebaseError(err, languageRef.current));
      } finally {
        setOnlineBusy(false);
      }
    },
    [onlineUser]
  );

  const handleLeaveRoom = useCallback(async () => {
    setOnlineError(null);
    if (onlineModalTimerRef.current !== null) {
      window.clearTimeout(onlineModalTimerRef.current);
      onlineModalTimerRef.current = null;
    }
    const code = activeRoomCode;
    const uid = onlineUser?.uid;
    setActiveRoomCode(null);
    setActiveRoom(null);
    setLastOnlineMatchRecord(null);
    setIsOnlineSummaryOpen(false);
    setIsOnlineIntroOpen(false);
    shownIntroRoomRef.current = null;
    setVictoryBurstKey(0);
    if (code && uid) {
      try {
        await leaveOnlineRoom({ roomCode: code, uid });
      } catch {
        // Ignore cleanup errors
      }
    }
  }, [activeRoomCode, onlineUser]);

  const handleOnlineCellClick = useCallback(
    async (cellIndex: number) => {
      if (!activeRoom || !onlineUser) return;
      if (activeRoom.status !== 'playing') return;
      if (!isUsersTurnInRoom(activeRoom, onlineUser.uid)) {
        triggerBoardShake(null);
        return;
      }
      if (activeRoom.board[cellIndex] !== null) {
        triggerBoardShake(cellIndex);
        return;
      }
      setOnlineError(null);
      playMoveSound(true, mutedRef.current);
      triggerHaptic('move', hapticsRef.current);
      try {
        await submitOnlineMove({
          roomCode: activeRoom.roomCode,
          uid: onlineUser.uid,
          cellIndex,
        });
      } catch (err) {
        setOnlineError(formatFirebaseError(err, languageRef.current));
        triggerBoardShake(cellIndex);
      }
    },
    [activeRoom, onlineUser, triggerBoardShake]
  );

  const handleOnlineNewRoom = useCallback(async () => {
    if (!activeRoom || !onlineUser) return;
    setOnlineError(null);
    setOnlineBusy(true);
    const keepPublic = activeRoom.publicRoom;
    try {
      const room = await createOnlineRoom({
        uid: onlineUser.uid,
        displayName: onlineUser.displayName || onlineUser.email?.split('@')[0] || 'Player',
        publicRoom: keepPublic,
      });
      if (onlineModalTimerRef.current !== null) {
        window.clearTimeout(onlineModalTimerRef.current);
        onlineModalTimerRef.current = null;
      }
      onlineRoundStartRef.current = Date.now();
      onlineRecordedKeyRef.current = null;
      prevOnlineBoardRef.current = room.board;
      setOnlineLastMoveIndex(null);
      setLastOnlineMatchRecord(null);
      setIsOnlineSummaryOpen(false);
      setIsOnlineIntroOpen(false);
      shownIntroRoomRef.current = null;
      setVictoryBurstKey(0);
      setActiveRoom(room);
      setActiveRoomCode(room.roomCode);
    } catch (err) {
      setOnlineError(formatFirebaseError(err, languageRef.current));
    } finally {
      setOnlineBusy(false);
    }
  }, [activeRoom, onlineUser]);

  const handleCopyActiveRoomCode = useCallback(async () => {
    if (!activeRoom) return;
    try {
      await navigator.clipboard.writeText(activeRoom.roomCode);
      setCopiedActiveRoom(true);
      window.setTimeout(() => setCopiedActiveRoom(false), 1800);
    } catch {
      // Ignore blocked clipboard errors
    }
  }, [activeRoom]);

  const dismissThemeHint = useCallback(() => {
    setShowThemeHint(false);
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(THEME_HINT_STORAGE_KEY, '1');
    } catch {
      // Ignore blocked storage in sandboxed iframes
    }
  }, []);

  const handleOpenSettings = useCallback(() => {
    dismissThemeHint();
    if (aiTimerRef.current !== null) {
      window.clearTimeout(aiTimerRef.current);
      aiTimerRef.current = null;
      setIsAiThinking(false);
    }
    if (screenState !== 'settings') {
      previousScreenRef.current = screenState;
    }
    setReplayMatch(null);
    setScreenState('settings');
  }, [dismissThemeHint, screenState]);

  const handleCloseSettings = useCallback(() => {
    const target = previousScreenRef.current;
    setScreenState(target === 'settings' ? 'title' : target);
  }, []);

  const finalizeRound = useCallback(
    (
      finalBoard: BoardState,
      win: WinResult | null,
      draw: boolean,
      activeMode: PlayMode,
      activeDifficulty: Difficulty,
      activePlayerMark: PlayerMark
    ) => {
      if (roundRecordedRef.current) return;
      roundRecordedRef.current = true;

      const movesCount = finalBoard.filter((c) => c !== null).length;
      const durationSec = Math.max(1, Math.round((Date.now() - roundStartRef.current) / 1000));

      const outcome: MatchOutcome = draw
        ? 'draw'
        : activeMode === 'local_2p'
          ? win?.winner === 'X'
            ? 'win'
            : 'loss'
          : win?.winner === activePlayerMark
            ? 'win'
            : 'loss';

      const record: MatchRecord = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        mode: activeMode,
        categoryName: toFirestoreCategoryName(activeMode),
        difficultyName: toFirestoreDifficultyName(activeDifficulty),
        outcome,
        winnerMark: win ? win.winner : null,
        difficulty: activeDifficulty,
        playerMark: activePlayerMark,
        movesCount,
        durationSec,
        timestamp: Date.now(),
        boardSnapshot: [...finalBoard],
        winningLine: win ? win.line : null,
      };

      setWinResult(win);
      setIsDraw(draw);
      setLastMatchRecord(record);
      setScreenState('round_summary');

      if (activeMode === 'local_2p') {
        setLocal2PStats((prev) => recordLocal2PMatch(prev, win ? win.winner : null));
        if (draw) {
          playDrawSound(mutedRef.current);
          triggerHaptic('draw', hapticsRef.current);
        } else {
          playWinSound(mutedRef.current);
          triggerHaptic('win', hapticsRef.current);
          setVictoryBurstKey((prev) => prev + 1);
        }
      } else {
        setStats((prev) => recordMatchResult(prev, record));
        if (outcome === 'win') {
          playWinSound(mutedRef.current);
          triggerHaptic('win', hapticsRef.current);
          setVictoryBurstKey((prev) => prev + 1);
        } else if (outcome === 'draw') {
          playDrawSound(mutedRef.current);
          triggerHaptic('draw', hapticsRef.current);
        } else {
          playLossSound(mutedRef.current);
          triggerHaptic('loss', hapticsRef.current);
        }
      }

      // Background cloud sync when signed in (never blocks offline play)
      if (onlineUserRef.current) {
        void saveCloudMatch(onlineUserRef.current.uid, record, {
          firstPlayer: activeMode === 'local_2p' ? firstTurn2P : 'X',
        }).catch(() => {});
      }

      modalTimerRef.current = window.setTimeout(() => {
        setIsSummaryModalOpen(true);
      }, 420);
    },
    []
  );

  const startNewRound = useCallback(
    (nextMode: PlayMode = playMode, nextFirst2P: PlayerMark = firstTurn2P) => {
      clearPendingTimers();
      roundRecordedRef.current = false;
      roundStartRef.current = Date.now();

      const freshBoard = createEmptyBoard();
      setBoard(freshBoard);
      setCurrentTurn(nextMode === 'local_2p' ? nextFirst2P : 'X');
      setLastMoveIndex(null);
      setLastAiDecision(null);
      setIsAiThinking(false);
      setWinResult(null);
      setIsDraw(false);
      setLastMatchRecord(null);
      setIsSummaryModalOpen(false);
      setReplayMatch(null);
      setInvalidCellIndex(null);
      setVictoryBurstKey(0);
      setScreenState('playing');

      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
    },
    [clearPendingTimers, firstTurn2P, playMode]
  );

  const handleStartFromTitle = useCallback(() => {
    if (playMode === 'online') {
      setScreenState('playing');
      return;
    }
    startNewRound(playMode, firstTurn2P);
  }, [firstTurn2P, playMode, startNewRound]);

  const handleCellClick = useCallback(
    (index: number) => {
      if (screenState !== 'playing' || isOnline || isGameOver) {
        return;
      }

      if (!is2P && (isAiThinking || currentTurn !== playerMark)) {
        triggerBoardShake(null);
        return;
      }

      if (board[index] !== null) {
        triggerBoardShake(index);
        return;
      }

      const placingMark = is2P ? currentTurn : playerMark;
      const nextBoard = [...board];
      nextBoard[index] = placingMark;
      setBoard(nextBoard);
      setLastMoveIndex(index);
      playMoveSound(is2P ? placingMark === 'X' : true, mutedRef.current);
      triggerHaptic('move', hapticsRef.current);

      const win = checkWinner(nextBoard);
      if (win !== null) {
        finalizeRound(nextBoard, win, false, playMode, difficulty, playerMark);
        return;
      }

      if (isBoardFull(nextBoard)) {
        finalizeRound(nextBoard, null, true, playMode, difficulty, playerMark);
        return;
      }

      setCurrentTurn(is2P ? getOpponentMark(currentTurn) : aiMark);
    },
    [
      aiMark,
      board,
      currentTurn,
      difficulty,
      finalizeRound,
      is2P,
      isAiThinking,
      isGameOver,
      isOnline,
      playMode,
      playerMark,
      screenState,
      triggerBoardShake,
    ]
  );

  // Trigger AI move automatically whenever it's AI's turn in Solo AI mode
  useEffect(() => {
    if (
      screenState !== 'playing' ||
      is2P ||
      isOnline ||
      isGameOver ||
      currentTurn !== aiMark
    ) {
      return;
    }

    setIsAiThinking(true);
    const delayMs = board.every((c) => c === null) ? 260 : 340;

    aiTimerRef.current = window.setTimeout(() => {
      const decision = chooseAiMove(board, aiMark, difficulty, Math.random, languageRef.current);
      if (!decision) {
        setIsAiThinking(false);
        return;
      }

      const nextBoard = [...board];
      nextBoard[decision.index] = aiMark;
      setBoard(nextBoard);
      setLastMoveIndex(decision.index);
      setLastAiDecision(decision);
      setIsAiThinking(false);
      playMoveSound(false, mutedRef.current);
      triggerHaptic('move', hapticsRef.current);

      const win = checkWinner(nextBoard);
      if (win !== null) {
        finalizeRound(nextBoard, win, false, playMode, difficulty, playerMark);
        return;
      }

      if (isBoardFull(nextBoard)) {
        finalizeRound(nextBoard, null, true, playMode, difficulty, playerMark);
        return;
      }

      setCurrentTurn(playerMark);
    }, delayMs);

    return () => {
      if (aiTimerRef.current !== null) {
        window.clearTimeout(aiTimerRef.current);
        aiTimerRef.current = null;
      }
    };
  }, [
    aiMark,
    board,
    currentTurn,
    difficulty,
    finalizeRound,
    is2P,
    isGameOver,
    isOnline,
    playMode,
    playerMark,
    screenState,
  ]);

  const handleChangePlayMode = useCallback(
    (nextMode: PlayMode) => {
      if (nextMode !== 'online' && activeRoomCode) {
        void handleLeaveRoom();
      }
      setPlayMode(nextMode);
      setOnlineError(null);
      if (nextMode === 'online') {
        clearPendingTimers();
        setIsAiThinking(false);
        setIsSummaryModalOpen(false);
        return;
      }
      if (screenState !== 'title' && screenState !== 'settings') {
        startNewRound(nextMode, firstTurn2P);
      }
    },
    [activeRoomCode, clearPendingTimers, firstTurn2P, handleLeaveRoom, screenState, startNewRound]
  );

  const handleChangeDifficulty = useCallback(
    (nextDifficulty: Difficulty) => {
      setDifficulty(nextDifficulty);
      if (screenState !== 'title' && screenState !== 'settings' && !isOnline) {
        startNewRound(playMode, firstTurn2P);
      }
    },
    [firstTurn2P, isOnline, playMode, screenState, startNewRound]
  );

  const handleChangePlayerMark = useCallback(
    (nextMark: PlayerMark) => {
      setPlayerMark(nextMark);
      if (screenState !== 'title' && screenState !== 'settings' && !isOnline) {
        startNewRound(playMode, firstTurn2P);
      }
    },
    [firstTurn2P, isOnline, playMode, screenState, startNewRound]
  );

  const handleChangeFirstTurn2P = useCallback(
    (nextMark: PlayerMark) => {
      setFirstTurn2P(nextMark);
      if (screenState !== 'title' && screenState !== 'settings' && !isOnline) {
        startNewRound(playMode, nextMark);
      }
    },
    [isOnline, playMode, screenState, startNewRound]
  );

  const handleSwapMarks = useCallback(() => {
    if (is2P) {
      const nextFirst = getOpponentMark(firstTurn2P);
      setFirstTurn2P(nextFirst);
      startNewRound(playMode, nextFirst);
    } else {
      const nextPlayer = getOpponentMark(playerMark);
      setPlayerMark(nextPlayer);
      startNewRound(playMode, firstTurn2P);
    }
  }, [firstTurn2P, is2P, playMode, playerMark, startNewRound]);

  const handleResetLocal2P = useCallback(() => {
    const fresh = createLocal2PStats();
    setLocal2PStats(fresh);
    saveLocal2PStats(fresh);
  }, []);

  const handleResetStats = useCallback(() => {
    const fresh = createInitialStats();
    setStats(fresh);
    saveStoredStats(fresh);
  }, []);

  const handleReturnToTitle = useCallback(() => {
    clearPendingTimers();
    if (activeRoomCode) {
      void handleLeaveRoom();
    }
    setIsAiThinking(false);
    setIsSummaryModalOpen(false);
    setReplayMatch(null);
    setVictoryBurstKey(0);
    setScreenState('title');
  }, [activeRoomCode, clearPendingTimers, handleLeaveRoom]);

  // Global keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) {
        return;
      }
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }

      if (screenState === 'settings') {
        if (e.key === 'Escape') {
          e.preventDefault();
          handleCloseSettings();
        }
        return;
      }

      const anyDialogOpen = document.querySelector('[role="dialog"]') !== null;

      if (screenState === 'title') {
        if (anyDialogOpen) return;
        if (e.key === 'Escape' && showThemeHint) {
          e.preventDefault();
          dismissThemeHint();
          return;
        }
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleStartFromTitle();
        }
        return;
      }

      if (e.key === 'Escape') {
        if (replayMatch) {
          setReplayMatch(null);
        } else if (isOnlineSummaryOpen) {
          setIsOnlineSummaryOpen(false);
        } else if (isSummaryModalOpen) {
          setIsSummaryModalOpen(false);
        } else if (!anyDialogOpen) {
          handleReturnToTitle();
        }
        return;
      }

      if (anyDialogOpen) {
        return;
      }

      if (isOnlinePlayingOrFinished && e.key >= '1' && e.key <= '9') {
        void handleOnlineCellClick(Number(e.key) - 1);
        return;
      }

      if (isOnline) {
        return;
      }

      if (e.key >= '1' && e.key <= '9') {
        handleCellClick(Number(e.key) - 1);
        return;
      }

      const lower = e.key.toLowerCase();
      if (lower === 'r') {
        e.preventDefault();
        startNewRound();
      } else if (lower === 'h') {
        e.preventDefault();
        setShowHints((prev) => !prev);
      } else if (lower === 'm') {
        e.preventDefault();
        setMuted((prev) => !prev);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    dismissThemeHint,
    handleCellClick,
    handleCloseSettings,
    handleOnlineCellClick,
    handleReturnToTitle,
    handleStartFromTitle,
    isOnline,
    isOnlinePlayingOrFinished,
    isSummaryModalOpen,
    isOnlineSummaryOpen,
    replayMatch,
    screenState,
    showThemeHint,
    startNewRound,
  ]);

  const cellAnalysis = useMemo(() => {
    if (!showHints || isOnline || isGameOver || !isPlayerTurn) return [];
    const evalMark = is2P ? currentTurn : playerMark;
    return analyzeBoardForPlayer(board, evalMark, language);
  }, [board, currentTurn, is2P, isGameOver, isOnline, isPlayerTurn, language, playerMark, showHints]);

  const t = getTranslations(language);

  if (screenState === 'settings') {
    return (
      <>
        <SettingsScreen
          language={language}
          displayMode={displayMode}
          theme={theme}
          soundEnabled={!muted}
          hapticsEnabled={hapticsEnabled}
          user={onlineUser}
          authLoading={authLoading}
          authError={authError}
          onlineStats={onlineStats}
          syncingCloud={syncingCloud}
          onSignIn={() => void handleSignIn()}
          onSignOut={() => void handleSignOut()}
          onSyncNow={() => {
            if (onlineUser) void refreshCloudData(onlineUser);
          }}
          onDeleteAccount={handleDeleteAccount}
          onChangeLanguage={setLanguage}
          onChangeDisplayMode={setDisplayMode}
          onChangeTheme={setTheme}
          onToggleSound={() => setMuted((prev) => !prev)}
          onToggleHaptics={() => setHapticsEnabled((prev) => !prev)}
          onBack={handleCloseSettings}
        />
        <OfflineIndicator language={language} />
      </>
    );
  }

  if (screenState === 'title') {
    return (
      <>
        <TitleScreen
          playMode={playMode}
          difficulty={difficulty}
          playerMark={playerMark}
          firstTurn2P={firstTurn2P}
          language={language}
          stats={stats}
          onlineUser={onlineUser}
          onlineStats={onlineStats}
          showThemeHint={showThemeHint}
          onChangeLanguage={setLanguage}
          onDismissThemeHint={dismissThemeHint}
          onChangePlayMode={setPlayMode}
          onChangeDifficulty={setDifficulty}
          onChangePlayerMark={setPlayerMark}
          onChangeFirstTurn2P={setFirstTurn2P}
          onOpenSettings={handleOpenSettings}
          onStartGame={handleStartFromTitle}
        />
        <OfflineIndicator language={language} />
      </>
    );
  }

  // Derive active online room view data
  const myOnlineMark: PlayerMark =
    activeRoom && onlineUser ? getPlayerMarkInRoom(activeRoom, onlineUser.uid) ?? 'X' : 'X';
  const opponentName =
    activeRoom && onlineUser
      ? activeRoom.hostUid === onlineUser.uid
        ? activeRoom.guestName || t.onlineRoomCreatedAt
        : activeRoom.hostName
      : '';
  const onlineIsMyTurn =
    activeRoom && onlineUser ? isUsersTurnInRoom(activeRoom, onlineUser.uid) : false;
  const onlineWinResult: WinResult | null =
    activeRoom && activeRoom.winnerMark && activeRoom.winningLine
      ? { winner: activeRoom.winnerMark, line: activeRoom.winningLine, lineIndex: -1 }
      : null;
  const onlineMovesPlayed = activeRoom
    ? activeRoom.board.filter((c) => c !== null).length
    : 0;
  const onlineHeadline = activeRoom
    ? activeRoom.status === 'finished'
      ? activeRoom.isDraw
        ? t.statusHeadlines.draw
        : activeRoom.winnerMark === myOnlineMark
          ? t.onlineYouWon
          : t.onlineOpponentWon(opponentName)
      : onlineIsMyTurn
        ? t.onlineYourTurn(myOnlineMark)
        : t.onlineOpponentTurn(opponentName, activeRoom.currentTurn)
    : t.onlineLobbyTitle;
  const movesPlayed = board.filter((c) => c !== null).length;
  const statusHeadline = isOnline
    ? onlineHeadline
    : isGameOver
      ? isDraw
        ? t.statusHeadlines.draw
        : is2P
          ? winResult?.winner === 'X'
            ? t.statusHeadlines.p1Win
            : t.statusHeadlines.p2Win
          : winResult?.winner === playerMark
            ? t.statusHeadlines.playerWin
            : t.statusHeadlines.aiWin
      : is2P
        ? currentTurn === 'X'
          ? t.statusHeadlines.p1Turn
          : t.statusHeadlines.p2Turn
        : isAiThinking
          ? t.statusHeadlines.aiThinking(aiMark)
          : t.statusHeadlines.playerTurn(playerMark);

  return (
    <main className="min-h-screen w-full px-4 py-5 sm:px-8 sm:py-7 max-w-6xl mx-auto flex flex-col justify-between gap-6">
      {/* Compact Perimeter Game Bar */}
      <div className="flex items-center justify-between gap-2 sm:gap-4 pb-3 border-b border-[var(--border-color)] flex-wrap">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <button
            type="button"
            onClick={handleReturnToTitle}
            aria-label={t.backToTitleAria}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-strong)] text-xs sm:text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring-focus)]"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t.backToTitle}</span>
          </button>
          <span className="hidden sm:inline font-display text-lg sm:text-xl font-bold tracking-tight text-[var(--text-primary)] whitespace-nowrap truncate">
            {t.appName}
          </span>
        </div>

        {/* Utility Action Buttons */}
        <div className="flex flex-wrap items-center justify-end gap-2">
          <PWAInstallButton variant="header" language={language} />

          {!isOnline && (
            <button
              type="button"
              aria-pressed={showHints}
              aria-label={t.hintsAria}
              onClick={() => setShowHints((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring-focus)] ${
                showHints
                  ? 'bg-[var(--accent-win-bg)] border-[var(--accent-win-border)] text-[var(--accent-win)]'
                  : 'bg-[var(--bg-surface)] border-[var(--border-strong)] text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Lightbulb className="w-4 h-4" aria-hidden="true" />
              <span>{t.hintsLabel}</span>
            </button>
          )}

          <button
            type="button"
            aria-pressed={muted}
            aria-label={muted ? t.unmuteAria : t.muteAria}
            onClick={() => setMuted((prev) => !prev)}
            className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-strong)] text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring-focus)]"
          >
            {muted ? (
              <VolumeX className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Volume2 className="w-4 h-4" aria-hidden="true" />
            )}
          </button>

          <LanguageToggle language={language} onChangeLanguage={setLanguage} />

          <button
            type="button"
            data-open-settings="true"
            onClick={handleOpenSettings}
            aria-label={t.settingsAria}
            className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-strong)] text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring-focus)]"
          >
            <Settings className="w-4 h-4" aria-hidden="true" />
          </button>

          {!isOnline && (
            <button
              type="button"
              onClick={() => startNewRound()}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--cta-bg)] text-[var(--cta-fg)] text-xs sm:text-sm font-semibold hover:bg-[var(--cta-hover)] active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring-focus)]"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>{t.newGameBtn}</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Two-Column Arena & Telemetry Dock */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-9 items-start my-auto">
        {/* Left: Primary Focal Board Arena or Live Online Lobby */}
        <section
          aria-label={t.boardGridAria}
          className="lg:col-span-7 lg:sticky lg:top-5 flex flex-col items-center gap-4 sm:gap-5"
        >
          {isOnline && !isOnlinePlayingOrFinished ? (
            <OnlineLobbyPanel
              language={language}
              user={onlineUser}
              authLoading={authLoading}
              authError={authError}
              onlineError={onlineError}
              onlineBusy={onlineBusy}
              onlineStats={onlineStats}
              publicRooms={publicRooms}
              activeRoom={activeRoom}
              onSignIn={() => void handleSignIn()}
              onSignOut={() => void handleSignOut()}
              onQuickMatch={() => void handleQuickMatch()}
              onCreateRoom={(pub) => void handleCreateRoom(pub)}
              onJoinByCode={(code) => void handleJoinByCode(code)}
              onLeaveRoom={() => void handleLeaveRoom()}
              onPlayOffline={() => handleChangePlayMode('solo_ai')}
            />
          ) : isOnline && activeRoom ? (
            <>
              {/* Live Online Room Match Header */}
              <div className="w-full max-w-[420px] flex items-center justify-between gap-3 px-1">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-strong)] flex items-center justify-center shrink-0">
                    <MarkIcon
                      mark={
                        activeRoom.status === 'finished' && activeRoom.winnerMark
                          ? activeRoom.winnerMark
                          : activeRoom.currentTurn
                      }
                      size="sm"
                      animate={false}
                    />
                  </div>
                  <div className="min-w-0">
                    <div
                      data-testid="turn-status"
                      className={`text-base sm:text-lg font-bold tracking-tight truncate ${
                        activeRoom.status === 'finished' && !activeRoom.isDraw
                          ? activeRoom.winnerMark === myOnlineMark
                            ? 'text-[var(--accent-win)]'
                            : 'text-[var(--accent-loss)]'
                          : 'text-[var(--text-primary)]'
                      }`}
                    >
                      {statusHeadline}
                    </div>
                    <div className="text-xs text-[var(--text-muted)] flex items-center gap-2 font-mono tabular-nums">
                      <span className="font-sans truncate">{t.onlineVsLabel(opponentName)}</span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {t.turnCountLabel} {onlineMovesPlayed}/9
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => void handleCopyActiveRoomCode()}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-strong)] font-mono text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] transition-colors cursor-pointer shrink-0"
                  title={t.onlineCopyCodeBtn}
                >
                  {copiedActiveRoom ? (
                    <Check className="w-3.5 h-3.5 text-[var(--accent-win)]" aria-hidden="true" />
                  ) : (
                    <Copy className="w-3.5 h-3.5 text-[var(--text-muted)]" aria-hidden="true" />
                  )}
                  <span>{activeRoom.roomCode}</span>
                </button>
              </div>

              {onlineError && (
                <div
                  role="alert"
                  className="w-full max-w-[420px] rounded-xl bg-[var(--mark-x-bg)] border border-[var(--accent-loss)]/40 p-3 flex items-start gap-2 text-xs text-[var(--accent-loss)]"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{onlineError}</span>
                </div>
              )}

              {/* Live Online 3x3 Board */}
              <div ref={boardWrapperRef} className="w-full max-w-[420px]">
                <GameBoard
                  board={activeRoom.board}
                  playerMark={myOnlineMark}
                  activeMark={myOnlineMark}
                  is2PMode={false}
                  language={language}
                  isPlayerTurn={onlineIsMyTurn}
                  isAiThinking={false}
                  isGameOver={activeRoom.status === 'finished'}
                  winResult={onlineWinResult}
                  lastMoveIndex={onlineLastMoveIndex}
                  showHints={false}
                  cellAnalysis={[]}
                  shakeTrigger={shakeTrigger}
                  invalidCellIndex={invalidCellIndex}
                  onCellClick={(idx) => void handleOnlineCellClick(idx)}
                />
              </div>

              {/* Online Match Controls Strip */}
              <div className="w-full max-w-[420px] rounded-xl bg-[var(--bg-surface)] border border-[var(--border-color)] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs text-[var(--text-secondary)]">
                  {t.onlineYourMarkIs(myOnlineMark)}
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  {activeRoom.status === 'finished' &&
                    !isOnlineSummaryOpen &&
                    lastOnlineMatchRecord && (
                      <button
                        type="button"
                        onClick={() => setIsOnlineSummaryOpen(true)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-strong)] text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <span>{t.viewResult}</span>
                      </button>
                    )}
                  {activeRoom.status === 'finished' && (
                    <button
                      type="button"
                      disabled={onlineBusy}
                      onClick={() => void handleOnlineNewRoom()}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--cta-bg)] text-[var(--cta-fg)] text-xs font-semibold hover:bg-[var(--cta-hover)] transition-colors cursor-pointer disabled:opacity-60"
                    >
                      <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{t.onlineRematchBtn}</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => void handleLeaveRoom()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-strong)] text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] transition-colors cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t.onlineLeaveRoomBtn}</span>
                  </button>
                </div>
              </div>
            </>
          ) : (
            <>
              {/* Turn & Match Status Header */}
              <div className="w-full max-w-[420px] flex items-center justify-between gap-4 px-1">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-strong)] flex items-center justify-center shrink-0">
                    <MarkIcon
                      mark={
                        isGameOver && winResult
                          ? winResult.winner
                          : is2P
                            ? currentTurn
                            : isAiThinking
                              ? aiMark
                              : playerMark
                      }
                      size="sm"
                      animate={false}
                    />
                  </div>
                  <div className="min-w-0">
                    <div
                      data-testid="turn-status"
                      className={`text-base sm:text-lg font-bold tracking-tight truncate ${
                        isGameOver
                          ? isDraw
                            ? 'text-[var(--text-primary)]'
                            : is2P
                              ? winResult?.winner === 'X'
                                ? 'text-[var(--mark-x)]'
                                : 'text-[var(--mark-o)]'
                              : winResult?.winner === playerMark
                                ? 'text-[var(--accent-win)]'
                                : 'text-[var(--mark-o)]'
                          : 'text-[var(--text-primary)]'
                      }`}
                    >
                      {statusHeadline}
                    </div>
                    <div className="text-xs text-[var(--text-muted)] flex items-center gap-2 font-mono tabular-nums">
                      <span className="font-sans">
                        {is2P
                          ? t.playModes.local_2p.label
                          : getDifficultyLabel(difficulty, language)}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {t.turnCountLabel} {movesPlayed}/9
                      </span>
                    </div>
                  </div>
                </div>

                {isGameOver && !isSummaryModalOpen && lastMatchRecord && (
                  <button
                    type="button"
                    onClick={() => setIsSummaryModalOpen(true)}
                    className="px-3 py-1.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-strong)] text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    {t.viewResult}
                  </button>
                )}
              </div>

              {/* Interactive 3x3 Board */}
              <div ref={boardWrapperRef} className="w-full max-w-[420px]">
                <GameBoard
                  board={board}
                  playerMark={playerMark}
                  activeMark={is2P ? currentTurn : playerMark}
                  is2PMode={is2P}
                  language={language}
                  isPlayerTurn={isPlayerTurn}
                  isAiThinking={isAiThinking}
                  isGameOver={isGameOver}
                  winResult={winResult}
                  lastMoveIndex={lastMoveIndex}
                  showHints={showHints}
                  cellAnalysis={cellAnalysis}
                  shakeTrigger={shakeTrigger}
                  invalidCellIndex={invalidCellIndex}
                  onCellClick={handleCellClick}
                />
              </div>

              {/* Smart AI Tactical Insight or 2-Player Info Strip */}
              <div
                data-testid="ai-insight"
                className="w-full max-w-[420px] rounded-xl bg-[var(--bg-surface)] border border-[var(--border-color)] px-4 py-3 space-y-1 transition-colors duration-200"
              >
                {is2P ? (
                  <>
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5 text-[var(--mark-o)]" aria-hidden="true" />
                        {t.insight2pTitle}
                      </span>
                      <span className="font-mono text-[var(--text-muted)] tabular-nums">
                        {language === 'en'
                          ? `X ${local2PStats.xWins} · D ${local2PStats.draws} · O ${local2PStats.oWins}`
                          : `X ${local2PStats.xWins} · H ${local2PStats.draws} · O ${local2PStats.oWins}`}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                      {lastMoveIndex !== null
                        ? t.insight2pLastMove(
                            getCellLabel(lastMoveIndex, language),
                            isGameOver,
                            currentTurn
                          )
                        : t.insight2pOpening(firstTurn2P)}
                    </p>
                  </>
                ) : (
                  <>
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
                        <Brain className="w-3.5 h-3.5 text-[var(--mark-o)]" aria-hidden="true" />
                        {t.insightAiTitle}
                      </span>
                      {lastAiDecision ? (
                        <span className="font-mono text-[var(--text-muted)] tabular-nums">
                          {lastAiDecision.nodesEvaluated.toLocaleString(
                            language === 'en' ? 'en-US' : 'vi-VN'
                          )}{' '}
                          {t.nodesUnit} · {lastAiDecision.computeTimeMs}ms
                        </span>
                      ) : (
                        <span className="text-[var(--text-subtle)]">{t.readyToCalculate}</span>
                      )}
                    </div>
                    <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                      {isAiThinking
                        ? t.aiThinkingDesc
                        : lastAiDecision
                          ? describeMoveReason(
                              lastAiDecision.boardBefore,
                              lastAiDecision.index,
                              lastAiDecision.aiMark,
                              lastAiDecision.score,
                              lastAiDecision.difficulty,
                              language
                            )
                          : playerMark === 'X'
                            ? t.playerOpeningDesc
                            : t.aiOpeningDesc}
                    </p>
                  </>
                )}
              </div>
            </>
          )}
        </section>

        {/* Right: Mode Switcher & Post-Match Statistics Dock */}
        <div className="lg:col-span-5">
          <StatsPanel
            playMode={playMode}
            difficulty={difficulty}
            playerMark={playerMark}
            firstTurn2P={firstTurn2P}
            language={language}
            stats={stats}
            local2PStats={local2PStats}
            onlineUser={onlineUser}
            onlineStats={onlineStats}
            onChangePlayMode={handleChangePlayMode}
            onChangeDifficulty={handleChangeDifficulty}
            onChangePlayerMark={handleChangePlayerMark}
            onChangeFirstTurn2P={handleChangeFirstTurn2P}
            onOpenSettings={handleOpenSettings}
            onResetLocal2P={handleResetLocal2P}
            onResetStats={handleResetStats}
            onReplayMatch={setReplayMatch}
          />
        </div>
      </div>

      {/* Bottom Keyboard Control Strip */}
      <div className="flex flex-wrap items-center justify-center sm:justify-between gap-2 text-xs text-[var(--text-muted)] pt-2 border-t border-[var(--border-color)]">
        <span>{t.gameFooterHint}</span>
        <span>
          {isOnline
            ? t.onlineLobbySub
            : is2P
              ? t.footerVs2P
              : t.footerVsAI(playerMark, aiMark)}
        </span>
      </div>

      {/* Canvas Particle Explosion on Win */}
      <VictoryParticles
        burstKey={victoryBurstKey}
        boardElement={boardWrapperRef.current}
        winningLine={
          isOnlinePlayingOrFinished
            ? onlineWinResult
              ? onlineWinResult.line
              : null
            : winResult
              ? winResult.line
              : null
        }
        theme={theme}
      />

      {/* Offline Status Toast */}
      <OfflineIndicator language={language} />

      {/* Match History Replay Modal */}
      {replayMatch && (
        <MatchReplayModal
          match={replayMatch}
          language={language}
          onClose={() => setReplayMatch(null)}
        />
      )}

      {/* Post-Match Summary Modal (Offline AI / 2P) */}
      {isSummaryModalOpen && lastMatchRecord && !isOnline && (
        <RoundSummaryModal
          match={lastMatchRecord}
          playMode={playMode}
          language={language}
          stats={stats}
          local2PStats={local2PStats}
          onPlayAgain={() => startNewRound()}
          onSwapMarks={handleSwapMarks}
          onInspectBoard={() => setIsSummaryModalOpen(false)}
        />
      )}

      {/* Pre-Match Online Matchup Intro Modal */}
      {isOnlineIntroOpen && isOnline && activeRoom && onlineUser && activeRoom.status === 'playing' && (
        <OnlineMatchIntroModal
          roomCode={activeRoom.roomCode}
          publicRoom={activeRoom.publicRoom}
          playerName={
            onlineUser.displayName || onlineUser.email?.split('@')[0] || (language === 'en' ? 'You' : 'Bạn')
          }
          opponentName={opponentName}
          myMark={myOnlineMark}
          language={language}
          onStart={() => setIsOnlineIntroOpen(false)}
        />
      )}

      {/* Post-Match Summary Modal (Online Multiplayer) */}
      {isOnlineSummaryOpen && lastOnlineMatchRecord && isOnline && activeRoom && (
        <RoundSummaryModal
          match={lastOnlineMatchRecord}
          playMode="online"
          language={language}
          stats={stats}
          local2PStats={local2PStats}
          onlineStats={onlineStats}
          onlineRoomCode={activeRoom.roomCode}
          opponentName={opponentName}
          isBusy={onlineBusy}
          onPlayAgain={() => void handleOnlineNewRoom()}
          onBackToLobby={() => void handleLeaveRoom()}
          onInspectBoard={() => setIsOnlineSummaryOpen(false)}
        />
      )}
    </main>
  );
}
