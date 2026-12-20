import { ArrowRight, Brain, Palette, ShieldCheck, Sparkles, Trophy, Users } from 'lucide-react';
import { getTranslations } from '../game/i18n';
import { calculateWinRate } from '../game/stats';
import { BOARD_THEMES } from '../game/themes';
import type {
  BoardTheme,
  Difficulty,
  GameStats,
  Language,
  PlayMode,
  PlayerMark,
} from '../game/types';
import { LanguageSwitcher } from './LanguageSwitcher';
import { MarkIcon } from './MarkIcon';
import { PWAInstallButton } from './PWAInstallButton';

interface TitleScreenProps {
  playMode: PlayMode;
  difficulty: Difficulty;
  playerMark: PlayerMark;
  firstTurn2P: PlayerMark;
  theme: BoardTheme;
  language: Language;
  stats: GameStats;
  onChangePlayMode: (mode: PlayMode) => void;
  onChangeDifficulty: (difficulty: Difficulty) => void;
  onChangePlayerMark: (mark: PlayerMark) => void;
  onChangeFirstTurn2P: (mark: PlayerMark) => void;
  onChangeTheme: (theme: BoardTheme) => void;
  onChangeLanguage: (language: Language) => void;
  onStartGame: () => void;
}

const PLAY_MODE_IDS: readonly PlayMode[] = ['solo_ai', 'tournament', 'local_2p'];
const DIFFICULTY_IDS: readonly Difficulty[] = ['easy', 'medium', 'unbeatable'];

export function TitleScreen({
  playMode,
  difficulty,
  playerMark,
  firstTurn2P,
  theme,
  language,
  stats,
  onChangePlayMode,
  onChangeDifficulty,
  onChangePlayerMark,
  onChangeFirstTurn2P,
  onChangeTheme,
  onChangeLanguage,
  onStartGame,
}: TitleScreenProps) {
  const t = getTranslations(language);
  const winRate = calculateWinRate(stats.wins, stats.totalGames);

  return (
    <main className="min-h-screen w-full flex flex-col justify-between px-6 py-8 sm:px-10 sm:py-10 max-w-6xl mx-auto">
      {/* Top quiet identity line */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-[var(--text-muted)]">
        <span className="font-semibold tracking-tight text-[var(--text-primary)]">
          {t.appName}
        </span>
        <div className="flex items-center gap-3">
          {stats.totalGames > 0 ? (
            <div className="flex items-center gap-2 font-mono tabular-nums text-xs sm:text-sm">
              <span>{t.formatGamesCount(stats.totalGames)}</span>
              <span aria-hidden="true">·</span>
              <span className="text-[var(--accent-win)] font-medium">
                {t.formatWinsCount(stats.wins)}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {t.winRatePrefix} {winRate}%
              </span>
            </div>
          ) : (
            <span className="text-xs sm:text-sm">{t.tagline}</span>
          )}
          <LanguageSwitcher language={language} onChangeLanguage={onChangeLanguage} />
        </div>
      </div>

      {/* Centerpiece split composition */}
      <section className="my-auto py-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
        {/* Left: Emblem & Title Lockup */}
        <div className="lg:col-span-6 space-y-6">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-color)] shadow-sm p-3 transition-colors duration-200">
            <svg viewBox="0 0 80 80" fill="none" className="w-full h-full" aria-hidden="true">
              <line x1="28" y1="8" x2="28" y2="72" stroke="var(--border-strong)" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="52" y1="8" x2="52" y2="72" stroke="var(--border-strong)" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="8" y1="28" x2="72" y2="28" stroke="var(--border-strong)" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="8" y1="52" x2="72" y2="52" stroke="var(--border-strong)" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M12 12L23 23M23 12L12 23" stroke="var(--mark-x)" strokeWidth="3.5" strokeLinecap="round" />
              <path d="M34.5 34.5L45.5 45.5M45.5 34.5L34.5 45.5" stroke="var(--mark-x)" strokeWidth="3.5" strokeLinecap="round" />
              <circle cx="62" cy="17.5" r="5.8" stroke="var(--mark-o)" strokeWidth="3.5" />
              <circle cx="17.5" cy="62" r="5.8" stroke="var(--mark-o)" strokeWidth="3.5" />
              <path d="M56.5 56.5L67.5 67.5M67.5 56.5L56.5 67.5" stroke="var(--mark-x)" strokeWidth="3.5" strokeLinecap="round" />
              <line x1="10" y1="10" x2="70" y2="70" stroke="var(--accent-win)" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="4 4" />
            </svg>
          </div>

          <div className="space-y-3">
            <h1
              className="font-display text-4xl sm:text-5xl lg:text-[3.4rem] font-bold tracking-tight text-[var(--text-primary)] leading-[1.08]"
              style={{ textWrap: 'balance' }}
            >
              {t.heroTitle}
            </h1>
            <p className="text-base sm:text-lg text-[var(--text-secondary)] max-w-xl leading-relaxed">
              {t.heroSubtitle}
            </p>
          </div>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <button
              type="button"
              data-start="true"
              onClick={onStartGame}
              className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-xl bg-[var(--cta-bg)] text-[var(--cta-fg)] font-semibold text-base hover:bg-[var(--cta-hover)] active:scale-[0.98] transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-canvas)] cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>{t.startGame}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
            <PWAInstallButton variant="title" language={language} />
          </div>
        </div>

        {/* Right: Interactive Match Setup Card */}
        <div className="lg:col-span-6 bg-[var(--bg-surface)] rounded-2xl border border-[var(--border-color)] p-6 sm:p-8 shadow-sm space-y-5 transition-colors duration-200">
          {/* Play Mode Selection */}
          <div className="space-y-2.5">
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">{t.selectPlayMode}</h2>
            <div
              className="grid grid-cols-3 gap-1.5 p-1 bg-[var(--bg-track)] rounded-xl"
              role="group"
              aria-label={t.selectPlayMode}
            >
              {PLAY_MODE_IDS.map((modeId) => {
                const active = playMode === modeId;
                const opt = t.playModes[modeId];
                return (
                  <button
                    key={modeId}
                    type="button"
                    data-mode-option={modeId}
                    aria-label={opt.ariaLabel}
                    aria-pressed={active}
                    onClick={() => onChangePlayMode(modeId)}
                    className={`flex items-center justify-center gap-1.5 py-2 px-2.5 text-xs sm:text-sm font-medium rounded-lg transition-all duration-150 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring-focus)] ${
                      active
                        ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm font-semibold'
                        : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {modeId === 'tournament' && (
                      <Trophy className="w-3.5 h-3.5 text-[var(--accent-win)] shrink-0" aria-hidden="true" />
                    )}
                    {modeId === 'local_2p' && (
                      <Users className="w-3.5 h-3.5 text-[var(--mark-o)] shrink-0" aria-hidden="true" />
                    )}
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
            {playMode === 'tournament' && (
              <p className="text-xs text-[var(--accent-win)] font-medium leading-relaxed">
                {t.tournamentBannerDesc}
              </p>
            )}
          </div>

          <hr className="border-[var(--border-color)]" />

          {playMode === 'local_2p' ? (
            <div className="space-y-4">
              <div className="rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-color)] p-4 space-y-2">
                <div className="text-sm font-semibold text-[var(--text-primary)] flex items-center gap-2">
                  <Users className="w-4 h-4 text-[var(--mark-o)]" aria-hidden="true" />
                  {t.local2pBannerTitle}
                </div>
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                  {t.local2pBannerDescPre}
                  <strong className="text-[var(--mark-x)]">X</strong>
                  {t.local2pBannerDescMid}
                  <strong className="text-[var(--mark-o)]">O</strong>
                  {t.local2pBannerDescPost}
                </p>
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                    {t.openingMark2P}
                  </h2>
                  <span className="text-xs text-[var(--text-muted)]">
                    {firstTurn2P === 'X' ? t.p1First : t.p2First}
                  </span>
                </div>
                <div
                  className="grid grid-cols-2 gap-1.5 p-1 bg-[var(--bg-track)] rounded-xl"
                  role="group"
                  aria-label={t.openingMark2P}
                >
                  <button
                    type="button"
                    aria-pressed={firstTurn2P === 'X'}
                    onClick={() => onChangeFirstTurn2P('X')}
                    className={`py-2.5 px-3 text-xs sm:text-sm font-medium rounded-lg transition-all duration-150 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring-focus)] ${
                      firstTurn2P === 'X'
                        ? 'bg-[var(--bg-surface)] text-[var(--mark-x)] shadow-sm font-semibold'
                        : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {t.p1MarkLabel}
                  </button>
                  <button
                    type="button"
                    aria-pressed={firstTurn2P === 'O'}
                    onClick={() => onChangeFirstTurn2P('O')}
                    className={`py-2.5 px-3 text-xs sm:text-sm font-medium rounded-lg transition-all duration-150 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring-focus)] ${
                      firstTurn2P === 'O'
                        ? 'bg-[var(--bg-surface)] text-[var(--mark-o)] shadow-sm font-semibold'
                        : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {t.p2MarkLabel}
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <>
              {/* Difficulty Selection */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                    {t.chooseDifficulty}
                  </h2>
                  <span className="text-xs text-[var(--text-muted)]">{t.changeAnytime}</span>
                </div>

                <div className="grid grid-cols-1 gap-2" role="radiogroup" aria-label={t.chooseDifficulty}>
                  {DIFFICULTY_IDS.map((diffId) => {
                    const active = difficulty === diffId;
                    const opt = t.difficulties[diffId];
                    return (
                      <button
                        key={diffId}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => onChangeDifficulty(diffId)}
                        className={`w-full text-left p-3 rounded-xl border transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring-focus)] ${
                          active
                            ? 'bg-[var(--bg-subtle)] border-[var(--text-primary)] text-[var(--text-primary)]'
                            : 'bg-[var(--bg-surface)] border-[var(--border-color)] text-[var(--text-secondary)] hover:border-[var(--border-cell-hover)]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-3">
                          <span className="font-semibold text-sm flex items-center gap-2 text-[var(--text-primary)]">
                            {diffId === 'unbeatable' ? (
                              <Brain className="w-4 h-4 text-[var(--mark-o)]" aria-hidden="true" />
                            ) : diffId === 'medium' ? (
                              <ShieldCheck className="w-4 h-4 text-[var(--accent-win)]" aria-hidden="true" />
                            ) : (
                              <Sparkles className="w-4 h-4 text-[var(--accent-warn)]" aria-hidden="true" />
                            )}
                            {opt.label}
                          </span>
                          <span
                            className={`text-xs font-medium ${
                              active ? 'text-[var(--text-primary)]' : 'text-[var(--text-subtle)]'
                            }`}
                          >
                            {active ? t.selected : t.select}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-[var(--text-muted)] leading-relaxed">
                          {opt.subtitle}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <hr className="border-[var(--border-color)]" />

              {/* Player Side Selection */}
              <div className="space-y-2.5">
                <h2 className="text-sm font-semibold text-[var(--text-primary)]">{t.chooseYourMark}</h2>
                <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label={t.chooseYourMark}>
                  <button
                    type="button"
                    role="radio"
                    aria-checked={playerMark === 'X'}
                    onClick={() => onChangePlayerMark('X')}
                    className={`flex items-center gap-3 p-3 rounded-xl border transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--mark-x)] ${
                      playerMark === 'X'
                        ? 'bg-[var(--mark-x-bg)] border-[var(--mark-x-border)] text-[var(--text-primary)]'
                        : 'bg-[var(--bg-surface)] border-[var(--border-color)] text-[var(--text-secondary)] hover:border-[var(--border-cell-hover)]'
                    }`}
                  >
                    <div className="w-8 h-8 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-color)] flex items-center justify-center shrink-0">
                      <MarkIcon mark="X" size="sm" animate={false} />
                    </div>
                    <div className="text-left min-w-0">
                      <div className="text-sm font-semibold whitespace-nowrap text-[var(--text-primary)]">
                        {t.markXTitle}
                      </div>
                      <div className="text-xs text-[var(--text-muted)] whitespace-nowrap">
                        {t.markXSub}
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    role="radio"
                    aria-checked={playerMark === 'O'}
                    onClick={() => onChangePlayerMark('O')}
                    className={`flex items-center gap-3 p-3 rounded-xl border transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--mark-o)] ${
                      playerMark === 'O'
                        ? 'bg-[var(--mark-o-bg)] border-[var(--mark-o-border)] text-[var(--text-primary)]'
                        : 'bg-[var(--bg-surface)] border-[var(--border-color)] text-[var(--text-secondary)] hover:border-[var(--border-cell-hover)]'
                    }`}
                  >
                    <div className="w-8 h-8 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-color)] flex items-center justify-center shrink-0">
                      <MarkIcon mark="O" size="sm" animate={false} />
                    </div>
                    <div className="text-left min-w-0">
                      <div className="text-sm font-semibold whitespace-nowrap text-[var(--text-primary)]">
                        {t.markOTitle}
                      </div>
                      <div className="text-xs text-[var(--text-muted)] whitespace-nowrap">
                        {t.markOSub}
                      </div>
                    </div>
                  </button>
                </div>
              </div>
            </>
          )}

          <hr className="border-[var(--border-color)]" />

          {/* Theme Palette Selector */}
          <div className="space-y-2.5">
            <h2 className="text-sm font-semibold text-[var(--text-primary)] flex items-center gap-2">
              <Palette className="w-4 h-4 text-[var(--text-muted)]" aria-hidden="true" />
              {t.boardPalette}
            </h2>
            <div
              className="grid grid-cols-3 gap-1.5 p-1 bg-[var(--bg-track)] rounded-xl"
              role="group"
              aria-label={t.boardPalette}
            >
              {BOARD_THEMES.map((item) => {
                const active = theme === item.id;
                const themeText = t.themeLabels[item.id];
                return (
                  <button
                    key={item.id}
                    type="button"
                    data-theme-option={item.id}
                    aria-label={themeText.ariaLabel}
                    aria-pressed={active}
                    onClick={() => onChangeTheme(item.id)}
                    className={`flex items-center justify-center gap-1.5 py-2 px-2.5 text-xs font-medium rounded-lg transition-all duration-150 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring-focus)] ${
                      active
                        ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm font-semibold'
                        : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="inline-flex items-center justify-center w-3.5 h-3.5 rounded-full border border-black/15 shrink-0"
                      style={{
                        background: `linear-gradient(135deg, ${item.previewX} 0%, ${item.previewX} 50%, ${item.previewO} 50%, ${item.previewO} 100%)`,
                      }}
                    />
                    <span>{themeText.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Clean single-line control hint */}
      <div className="flex flex-wrap items-center justify-center sm:justify-between gap-3 text-xs text-[var(--text-muted)] pt-2 border-t border-[var(--border-color)]">
        <span>{t.titleFooterHint}</span>
        <span>Minimax Alpha-Beta Pruning</span>
      </div>
    </main>
  );
}
