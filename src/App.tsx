import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Brain,
  Lightbulb,
  RotateCcw,
  Trophy,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { GameBoard } from './components/GameBoard';
import { LanguageSwitcher } from './components/LanguageSwitcher';
import { MarkIcon } from './components/MarkIcon';
import { MatchReplayModal } from './components/MatchReplayModal';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PWAInstallButton } from './components/PWAInstallButton';
import { RoundSummaryModal } from './components/RoundSummaryModal';
import { StatsPanel } from './components/StatsPanel';
import { TitleScreen } from './components/TitleScreen';
import { VictoryParticles } from './components/VictoryParticles';
import { analyzeBoardForPlayer, chooseAiMove, describeMoveReason } from './game/ai';
import { getTranslations, isValidLanguage } from './game/i18n';
import {
  checkWinner,
  createEmptyBoard,
  getCellLabel,
  getOpponentMark,
  isBoardFull,
} from './game/rules';
import {
  createInitialStats,
  createLocal2PStats,
  createTournamentSession,
  getDifficultyLabel,
  getTournamentDifficultyStats,
  isValidPlayMode,
  loadLocal2PStats,
  loadStoredStats,
  loadTournamentSession,
  PREFS_STORAGE_KEY,
  recordLocal2PMatch,
  recordMatchResult,
  recordTournamentMatch,
  saveLocal2PStats,
  saveStoredStats,
  saveTournamentSession,
} from './game/stats';
import { isValidBoardTheme } from './game/themes';
import type {
  AiMoveDecision,
  BoardState,
  BoardTheme,
  Difficulty,
  GameScreenState,
  GameStats,
  Language,
  Local2PStats,
  MatchOutcome,
  MatchRecord,
  PlayMode,
  PlayerMark,
  TournamentSessionState,
  WinResult,
} from './game/types';
import {
  playBlockedSound,
  playDrawSound,
  playLossSound,
  playMoveSound,
  playWinSound,
} from './utils/sound';

interface SavedPreferences {
  playMode: PlayMode;
  difficulty: Difficulty;
  playerMark: PlayerMark;
  theme: BoardTheme;
  language: Language;
  muted: boolean;
}

function loadPreferences(): SavedPreferences {
  const defaults: SavedPreferences = {
    playMode: 'solo_ai',
    difficulty: 'unbeatable',
    playerMark: 'X',
    theme: 'classic',
    language: 'vi',
    muted: false,
  };
  if (typeof window === 'undefined') return defaults;
  try {
    const raw = window.localStorage.getItem(PREFS_STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<SavedPreferences>;
    return {
      playMode: isValidPlayMode(parsed.playMode) ? parsed.playMode : defaults.playMode,
      difficulty:
        parsed.difficulty === 'easy' ||
        parsed.difficulty === 'medium' ||
        parsed.difficulty === 'unbeatable'
          ? parsed.difficulty
          : defaults.difficulty,
      playerMark: parsed.playerMark === 'O' ? 'O' : 'X',
      theme: isValidBoardTheme(parsed.theme) ? parsed.theme : defaults.theme,
      language: isValidLanguage(parsed.language) ? parsed.language : defaults.language,
      muted: Boolean(parsed.muted),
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
  const [firstTurn2P, setFirstTurn2P] = useState<PlayerMark>('X');
  const [theme, setTheme] = useState<BoardTheme>(initialPrefs.theme);
  const [language, setLanguage] = useState<Language>(initialPrefs.language);
  const [muted, setMuted] = useState<boolean>(initialPrefs.muted);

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
  const [tournamentSession, setTournamentSession] = useState<TournamentSessionState>(() =>
    loadTournamentSession()
  );
  const [local2PStats, setLocal2PStats] = useState<Local2PStats>(() => loadLocal2PStats());
  const [replayMatch, setReplayMatch] = useState<MatchRecord | null>(null);

  const boardWrapperRef = useRef<HTMLDivElement | null>(null);
  const roundStartRef = useRef<number>(Date.now());
  const aiTimerRef = useRef<number | null>(null);
  const modalTimerRef = useRef<number | null>(null);
  const invalidCellTimerRef = useRef<number | null>(null);
  const roundRecordedRef = useRef<boolean>(false);
  const languageRef = useRef<Language>(language);
  const mutedRef = useRef<boolean>(muted);

  useEffect(() => {
    languageRef.current = language;
  }, [language]);

  useEffect(() => {
    mutedRef.current = muted;
  }, [muted]);

  const is2P = playMode === 'local_2p';
  const isTournament = playMode === 'tournament';
  const aiMark = getOpponentMark(playerMark);
  const isGameOver = winResult !== null || isDraw;
  const isPlayerTurn =
    screenState === 'playing' && !isGameOver && (is2P || currentTurn === playerMark);

  // Sync theme to documentElement dataset, .dark class, and PWA theme-color meta tag
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    const themeColorMap: Record<BoardTheme, string> = {
      classic: '#f5f2eb',
      ocean: '#eef5f9',
      dark: '#111317',
    };
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', themeColorMap[theme]);
    }
  }, [theme]);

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
    } else if (isGameOver) {
      document.body.dataset.state = 'gameover';
    } else {
      document.body.dataset.state = 'playing';
    }
  }, [screenState, isGameOver]);

  // Persist user preferences
  useEffect(() => {
    savePreferences({ playMode, difficulty, playerMark, theme, language, muted });
  }, [playMode, difficulty, playerMark, theme, language, muted]);

  // Persist match statistics, tournament session & local 2P stats
  useEffect(() => {
    saveStoredStats(stats);
  }, [stats]);

  useEffect(() => {
    saveTournamentSession(tournamentSession);
  }, [tournamentSession]);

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

  const triggerBoardShake = useCallback(
    (cellIndex: number | null) => {
      setShakeTrigger((prev) => prev + 1);
      playBlockedSound(muted);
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
    },
    [muted]
  );

  useEffect(() => {
    return () => clearPendingTimers();
  }, [clearPendingTimers]);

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
          playDrawSound(muted);
        } else {
          playWinSound(muted);
          setVictoryBurstKey((prev) => prev + 1);
        }
      } else {
        setStats((prev) => recordMatchResult(prev, record));
        if (activeMode === 'tournament') {
          setTournamentSession((prev) => recordTournamentMatch(prev, outcome, activeDifficulty));
        }
        if (outcome === 'win') {
          playWinSound(mutedRef.current);
          setVictoryBurstKey((prev) => prev + 1);
        } else if (outcome === 'draw') {
          playDrawSound(mutedRef.current);
        } else {
          playLossSound(mutedRef.current);
        }
      }

      modalTimerRef.current = window.setTimeout(() => {
        setIsSummaryModalOpen(true);
      }, 420);
    },
    []
  );

  const startNewRound = useCallback(
    (
      nextMode: PlayMode = playMode,
      nextFirst2P: PlayerMark = firstTurn2P
    ) => {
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
    startNewRound(playMode, firstTurn2P);
  }, [firstTurn2P, playMode, startNewRound]);

  const handleCellClick = useCallback(
    (index: number) => {
      if (screenState !== 'playing' || isGameOver) {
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
      playMoveSound(is2P ? placingMark === 'X' : true, muted);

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
      muted,
      playMode,
      playerMark,
      screenState,
      triggerBoardShake,
    ]
  );

  // Trigger AI move automatically whenever it's AI's turn in Solo AI or Tournament mode
  useEffect(() => {
    if (
      screenState !== 'playing' ||
      is2P ||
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
    playMode,
    playerMark,
    screenState,
  ]);

  const handleChangePlayMode = useCallback(
    (nextMode: PlayMode) => {
      setPlayMode(nextMode);
      if (screenState !== 'title') {
        startNewRound(nextMode, firstTurn2P);
      }
    },
    [firstTurn2P, screenState, startNewRound]
  );

  const handleChangeDifficulty = useCallback(
    (nextDifficulty: Difficulty) => {
      setDifficulty(nextDifficulty);
      if (screenState !== 'title') {
        startNewRound(playMode, firstTurn2P);
      }
    },
    [firstTurn2P, playMode, screenState, startNewRound]
  );

  const handleChangePlayerMark = useCallback(
    (nextMark: PlayerMark) => {
      setPlayerMark(nextMark);
      if (screenState !== 'title') {
        startNewRound(playMode, firstTurn2P);
      }
    },
    [firstTurn2P, playMode, screenState, startNewRound]
  );

  const handleChangeFirstTurn2P = useCallback(
    (nextMark: PlayerMark) => {
      setFirstTurn2P(nextMark);
      if (screenState !== 'title') {
        startNewRound(playMode, nextMark);
      }
    },
    [playMode, screenState, startNewRound]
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

  const handleResetTournament = useCallback(() => {
    const fresh = createTournamentSession();
    setTournamentSession(fresh);
    saveTournamentSession(fresh);
  }, []);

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
    setIsAiThinking(false);
    setIsSummaryModalOpen(false);
    setReplayMatch(null);
    setVictoryBurstKey(0);
    setScreenState('title');
  }, [clearPendingTimers]);

  // Global keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) {
        return;
      }
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }

      const anyDialogOpen = document.querySelector('[role="dialog"]') !== null;

      if (screenState === 'title') {
        if (anyDialogOpen) return;
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleStartFromTitle();
        }
        return;
      }

      if (e.key === 'Escape') {
        if (replayMatch) {
          setReplayMatch(null);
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

      if (e.key >= '1' && e.key <= '9') {
        const idx = Number(e.key) - 1;
        handleCellClick(idx);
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
    handleCellClick,
    handleReturnToTitle,
    handleStartFromTitle,
    isSummaryModalOpen,
    replayMatch,
    screenState,
    startNewRound,
  ]);

  const cellAnalysis = useMemo(() => {
    if (!showHints || isGameOver || !isPlayerTurn) return [];
    const evalMark = is2P ? currentTurn : playerMark;
    return analyzeBoardForPlayer(board, evalMark, language);
  }, [board, currentTurn, is2P, isGameOver, isPlayerTurn, language, playerMark, showHints]);

  const t = getTranslations(language);

  if (screenState === 'title') {
    return (
      <>
        <TitleScreen
          playMode={playMode}
          difficulty={difficulty}
          playerMark={playerMark}
          firstTurn2P={firstTurn2P}
          theme={theme}
          language={language}
          stats={stats}
          onChangePlayMode={setPlayMode}
          onChangeDifficulty={setDifficulty}
          onChangePlayerMark={setPlayerMark}
          onChangeFirstTurn2P={setFirstTurn2P}
          onChangeTheme={setTheme}
          onChangeLanguage={setLanguage}
          onStartGame={handleStartFromTitle}
        />
        <OfflineIndicator language={language} />
      </>
    );
  }

  const movesPlayed = board.filter((c) => c !== null).length;

  const statusHeadline = isGameOver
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
      <div className="flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-[var(--border-color)]">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleReturnToTitle}
            aria-label={t.backToTitleAria}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-strong)] text-xs sm:text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring-focus)]"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>{t.backToTitle}</span>
          </button>
          <span className="font-display text-lg sm:text-xl font-bold tracking-tight text-[var(--text-primary)] whitespace-nowrap">
            {t.appName}
          </span>
        </div>

        {/* Utility Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          {isTournament && (
            <div
              data-testid="header-tournament-streak"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[var(--accent-win-bg)] border border-[var(--accent-win-border)] text-xs font-semibold text-[var(--accent-win)] whitespace-nowrap"
            >
              <Trophy className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.headerTournamentStreak}</span>
              <span className="font-mono tabular-nums">
                {getTournamentDifficultyStats(tournamentSession, difficulty).winStreak}
              </span>
            </div>
          )}

          <LanguageSwitcher language={language} onChangeLanguage={setLanguage} />

          <PWAInstallButton variant="header" language={language} />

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

          <button
            type="button"
            onClick={() => startNewRound()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--cta-bg)] text-[var(--cta-fg)] text-xs sm:text-sm font-semibold hover:bg-[var(--cta-hover)] active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring-focus)]"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>{isTournament ? t.nextRoundBtn : t.newGameBtn}</span>
          </button>
        </div>
      </div>

      {/* Main Two-Column Arena & Telemetry Dock */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-start my-auto">
        {/* Left: Primary Focal Board Arena */}
        <section
          aria-label={t.boardGridAria}
          className="lg:col-span-7 flex flex-col items-center gap-5"
        >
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
                      : isTournament
                        ? `${t.playModes.tournament.label} · ${getDifficultyLabel(difficulty, language)}`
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
        </section>

        {/* Right: Settings & Post-Match Statistics Dock */}
        <div className="lg:col-span-5">
          <StatsPanel
            playMode={playMode}
            difficulty={difficulty}
            playerMark={playerMark}
            firstTurn2P={firstTurn2P}
            theme={theme}
            language={language}
            stats={stats}
            tournamentSession={tournamentSession}
            local2PStats={local2PStats}
            onChangePlayMode={handleChangePlayMode}
            onChangeDifficulty={handleChangeDifficulty}
            onChangePlayerMark={handleChangePlayerMark}
            onChangeFirstTurn2P={handleChangeFirstTurn2P}
            onChangeTheme={setTheme}
            onResetTournament={handleResetTournament}
            onResetLocal2P={handleResetLocal2P}
            onResetStats={handleResetStats}
            onReplayMatch={setReplayMatch}
          />
        </div>
      </div>

      {/* Bottom Keyboard Control Strip */}
      <div className="flex flex-wrap items-center justify-center sm:justify-between gap-2 text-xs text-[var(--text-muted)] pt-2 border-t border-[var(--border-color)]">
        <span>{t.gameFooterHint}</span>
        <span>{is2P ? t.footerVs2P : t.footerVsAI(playerMark, aiMark)}</span>
      </div>

      {/* Canvas Particle Explosion on Win */}
      <VictoryParticles
        burstKey={victoryBurstKey}
        boardElement={boardWrapperRef.current}
        winningLine={winResult ? winResult.line : null}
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

      {/* Post-Match Summary Modal */}
      {isSummaryModalOpen && lastMatchRecord && (
        <RoundSummaryModal
          match={lastMatchRecord}
          playMode={playMode}
          language={language}
          stats={stats}
          tournamentSession={tournamentSession}
          local2PStats={local2PStats}
          onPlayAgain={() => startNewRound()}
          onSwapMarks={handleSwapMarks}
          onInspectBoard={() => setIsSummaryModalOpen(false)}
        />
      )}
    </main>
  );
}
