import { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  Cloud,
  Copy,
  Globe,
  Info,
  Languages,
  Loader2,
  LogIn,
  LogOut,
  Moon,
  Palette,
  RefreshCw,
  Sparkles,
  Sun,
  Trash2,
  Vibrate,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import { FIREBASE_DATABASE_ID, FIREBASE_PROJECT_ID } from '../firebase/config';
import { getTranslations } from '../game/i18n';
import { BOARD_THEMES, DISPLAY_MODES } from '../game/themes';
import type { BoardTheme, DisplayMode, Language, OnlineStats } from '../game/types';

interface SettingsScreenProps {
  language: Language;
  displayMode: DisplayMode;
  theme: BoardTheme;
  soundEnabled: boolean;
  hapticsEnabled: boolean;
  user: User | null;
  authLoading: boolean;
  authError: string | null;
  onlineStats: OnlineStats;
  syncingCloud: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
  onSyncNow: () => void;
  onDeleteAccount: () => Promise<boolean>;
  onChangeLanguage: (language: Language) => void;
  onChangeDisplayMode: (mode: DisplayMode) => void;
  onChangeTheme: (theme: BoardTheme) => void;
  onToggleSound: () => void;
  onToggleHaptics: () => void;
  onBack: () => void;
}

const WEB_DOMAINS = [
  'ais-dev-y3rispmt2t5hamh7whrjl4-569073567165.asia-northeast1.run.app',
  'ais-pre-y3rispmt2t5hamh7whrjl4-569073567165.asia-northeast1.run.app',
];

export function SettingsScreen({
  language,
  displayMode,
  theme,
  soundEnabled,
  hapticsEnabled,
  user,
  authLoading,
  authError,
  onlineStats,
  syncingCloud,
  onSignIn,
  onSignOut,
  onSyncNow,
  onDeleteAccount,
  onChangeLanguage,
  onChangeDisplayMode,
  onChangeTheme,
  onToggleSound,
  onToggleHaptics,
  onBack,
}: SettingsScreenProps) {
  const t = getTranslations(language);
  const [showDetails, setShowDetails] = useState(false);
  const [copiedDomains, setCopiedDomains] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteSuccessMsg, setDeleteSuccessMsg] = useState(false);

  const handleCopyDomains = async () => {
    const text = WEB_DOMAINS.join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopiedDomains(true);
      window.setTimeout(() => setCopiedDomains(false), 2000);
    } catch {
      try {
        const el = document.createElement('textarea');
        el.value = text;
        el.setAttribute('readonly', '');
        el.style.position = 'fixed';
        el.style.opacity = '0';
        document.body.appendChild(el);
        el.select();
        document.execCommand('copy');
        document.body.removeChild(el);
        setCopiedDomains(true);
        window.setTimeout(() => setCopiedDomains(false), 2000);
      } catch {
        // Ignore blocked clipboard errors
      }
    }
  };

  const handleConfirmDelete = async () => {
    setDeleting(true);
    const ok = await onDeleteAccount();
    setDeleting(false);
    if (ok) {
      setConfirmingDelete(false);
      setDeleteSuccessMsg(true);
      window.setTimeout(() => setDeleteSuccessMsg(false), 3500);
    }
  };

  return (
    <main
      className="min-h-screen w-full px-4 py-5 sm:px-8 sm:py-7 max-w-5xl mx-auto flex flex-col gap-5"
      data-testid="settings-screen"
    >
      {/* Top Bar */}
      <header className="flex items-center gap-3 pb-3 border-b border-[var(--border-color)]">
        <button
          type="button"
          onClick={onBack}
          aria-label={t.backAria}
          className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-strong)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring-focus)]"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        </button>
        <h1 className="font-display text-2xl font-bold tracking-tight text-[var(--text-primary)]">
          {t.settingsTitle}
        </h1>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-5 items-start">
        <div className="lg:col-span-7 space-y-4">
          {/* 1. Language Card */}
          <section className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-color)] p-5 space-y-3 shadow-sm">
            <div className="space-y-0.5">
              <h2 className="text-sm font-semibold text-[var(--text-primary)] flex items-center gap-2">
                <Languages className="w-4 h-4 text-[var(--text-muted)]" aria-hidden="true" />
                {t.settingsLangSection}
              </h2>
              <p className="text-xs text-[var(--text-muted)]">{t.settingsLangDesc}</p>
            </div>
            <div className="grid grid-cols-2 gap-3" role="group" aria-label={t.settingsLangSection}>
              {(
                [
                  { id: 'vi' as const, title: 'Tiếng Việt', code: 'VI' },
                  { id: 'en' as const, title: 'English', code: 'EN' },
                ]
              ).map((opt) => {
                const active = language === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    data-lang-option={opt.id}
                    aria-pressed={active}
                    onClick={() => onChangeLanguage(opt.id)}
                    className={`flex items-center justify-between gap-2 p-3.5 rounded-xl border text-left transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring-focus)] ${
                      active
                        ? 'bg-[var(--bg-subtle)] border-[var(--text-primary)] text-[var(--text-primary)]'
                        : 'bg-[var(--bg-surface)] border-[var(--border-color)] text-[var(--text-secondary)] hover:border-[var(--border-cell-hover)]'
                    }`}
                  >
                    <div>
                      <div className="text-sm font-semibold">{opt.title}</div>
                      <div className="text-[11px] font-mono text-[var(--text-muted)]">{opt.code}</div>
                    </div>
                    {active && (
                      <Check className="w-4 h-4 text-[var(--accent-win)] shrink-0" aria-hidden="true" />
                    )}
                  </button>
                );
              })}
            </div>
          </section>

          {/* 2. Appearance & Colors Card */}
          <section className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-color)] p-5 space-y-4 shadow-sm">
            <h2 className="text-sm font-semibold text-[var(--text-primary)] flex items-center gap-2">
              <Palette className="w-4 h-4 text-[var(--text-muted)]" aria-hidden="true" />
              {t.settingsAppearanceSection}
            </h2>

            {/* Display Mode: Light / Dark / Auto */}
            <div className="space-y-2">
              <span className="text-xs font-medium text-[var(--text-secondary)]">
                {t.settingsDisplayMode}
              </span>
              <div
                className="grid grid-cols-3 gap-1.5 p-1 bg-[var(--bg-track)] rounded-xl"
                role="group"
                aria-label={t.settingsDisplayMode}
              >
                {DISPLAY_MODES.map((modeId) => {
                  const active = displayMode === modeId;
                  return (
                    <button
                      key={modeId}
                      type="button"
                      data-display-mode-option={modeId}
                      aria-pressed={active}
                      onClick={() => onChangeDisplayMode(modeId)}
                      className={`flex items-center justify-center gap-1.5 py-2.5 px-2 text-xs sm:text-sm font-medium rounded-lg transition-all cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring-focus)] ${
                        active
                          ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm font-semibold'
                          : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {modeId === 'light' && <Sun className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
                      {modeId === 'dark' && <Moon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
                      {modeId === 'auto' && <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
                      <span>{t.displayModeLabels[modeId]}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 5 Color Palettes (matches Android app excluding wallpaper) */}
            <div className="space-y-2">
              <span className="text-xs font-medium text-[var(--text-secondary)]">
                {t.settingsColorPalette}
              </span>
              <div
                className="grid grid-cols-2 sm:grid-cols-3 gap-2"
                role="group"
                aria-label={t.settingsColorPalette}
              >
                {BOARD_THEMES.map((item) => {
                  const active = theme === item.id;
                  const labelInfo = t.themeLabels[item.id];
                  return (
                    <button
                      key={item.id}
                      type="button"
                      data-theme-option={item.id}
                      aria-label={labelInfo.ariaLabel}
                      aria-pressed={active}
                      onClick={() => onChangeTheme(item.id)}
                      className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border text-xs sm:text-sm font-medium transition-all cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring-focus)] ${
                        active
                          ? 'bg-[var(--bg-subtle)] border-[var(--text-primary)] text-[var(--text-primary)] font-semibold'
                          : 'bg-[var(--bg-surface)] border-[var(--border-color)] text-[var(--text-secondary)] hover:border-[var(--border-cell-hover)]'
                      }`}
                    >
                      <svg
                        viewBox="0 0 20 20"
                        className="w-4 h-4 shrink-0"
                        aria-hidden="true"
                      >
                        <circle cx="10" cy="10" r="9.25" fill={item.previewO} />
                        <path
                          d="M 3.459 16.541 A 9.25 9.25 0 0 1 16.541 3.459 Z"
                          fill={item.previewX}
                        />
                        <circle
                          cx="10"
                          cy="10"
                          r="9.25"
                          fill="none"
                          stroke="var(--text-primary)"
                          strokeOpacity="0.16"
                          strokeWidth="0.9"
                        />
                      </svg>
                      <span>{labelInfo.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          {/* 3. Sound & Haptics Card */}
          <section className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-color)] p-5 space-y-4 shadow-sm">
            <h2 className="text-sm font-semibold text-[var(--text-primary)] flex items-center gap-2">
              <Volume2 className="w-4 h-4 text-[var(--text-muted)]" aria-hidden="true" />
              {t.settingsSoundSection}
            </h2>

            <div className="space-y-3">
              {/* Sound Toggle */}
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  {soundEnabled ? (
                    <Volume2 className="w-4 h-4 text-[var(--text-secondary)] mt-0.5 shrink-0" aria-hidden="true" />
                  ) : (
                    <VolumeX className="w-4 h-4 text-[var(--text-subtle)] mt-0.5 shrink-0" aria-hidden="true" />
                  )}
                  <div>
                    <div className="text-sm font-medium text-[var(--text-primary)]">
                      {t.settingsSoundTitle}
                    </div>
                    <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                      {t.settingsSoundDesc}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  data-toggle-sound="true"
                  aria-checked={soundEnabled}
                  aria-label={t.settingsSoundTitle}
                  onClick={onToggleSound}
                  className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring-focus)] ${
                    soundEnabled ? 'bg-[var(--cta-bg)]' : 'bg-[var(--bg-track)] border border-[var(--border-strong)]'
                  }`}
                >
                  <span
                    className={`inline-block h-5 w-5 transform rounded-full transition-transform ${
                      soundEnabled
                        ? 'translate-x-6 bg-[var(--cta-fg)]'
                        : 'translate-x-1 bg-[var(--text-muted)]'
                    }`}
                  />
                </button>
              </div>

              <hr className="border-[var(--border-color)]" />

              {/* Haptics Toggle */}
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  <Vibrate
                    className={`w-4 h-4 mt-0.5 shrink-0 ${
                      hapticsEnabled ? 'text-[var(--text-secondary)]' : 'text-[var(--text-subtle)]'
                    }`}
                    aria-hidden="true"
                  />
                  <div>
                    <div className="text-sm font-medium text-[var(--text-primary)]">
                      {t.settingsHapticsTitle}
                    </div>
                    <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                      {t.settingsHapticsDesc}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  data-toggle-haptics="true"
                  aria-checked={hapticsEnabled}
                  aria-label={t.settingsHapticsTitle}
                  onClick={onToggleHaptics}
                  className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring-focus)] ${
                    hapticsEnabled ? 'bg-[var(--cta-bg)]' : 'bg-[var(--bg-track)] border border-[var(--border-strong)]'
                  }`}
                >
                  <span
                    className={`inline-block h-5 w-5 transform rounded-full transition-transform ${
                      hapticsEnabled
                        ? 'translate-x-6 bg-[var(--cta-fg)]'
                        : 'translate-x-1 bg-[var(--text-muted)]'
                    }`}
                  />
                </button>
              </div>
            </div>
          </section>
        </div>

        <div className="lg:col-span-5 space-y-4">
          {/* 4. Account & Sync Card (Live Firebase Google Auth + Firestore) */}
          <section className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-color)] p-5 space-y-4 shadow-sm">
            <h2 className="text-sm font-semibold text-[var(--text-primary)] flex items-center gap-2">
              <Globe className="w-4 h-4 text-[var(--text-muted)]" aria-hidden="true" />
              {t.settingsAccountSection}
            </h2>

            {deleteSuccessMsg && (
              <div className="rounded-xl bg-[var(--accent-win-bg)] border border-[var(--accent-win-border)] p-3 text-xs text-[var(--accent-win)] flex items-center gap-2">
                <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{t.authDeleteSuccess}</span>
              </div>
            )}

            {authError && (
              <div
                role="alert"
                className="rounded-xl bg-[var(--mark-x-bg)] border border-[var(--accent-loss)]/40 p-3 flex items-start gap-2.5 text-xs text-[var(--accent-loss)] leading-relaxed"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{authError}</span>
              </div>
            )}

            {authLoading ? (
              <div className="rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-color)] p-4 flex items-center gap-2.5 text-xs text-[var(--text-secondary)]">
                <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
                <span>{t.authSigningIn}</span>
              </div>
            ) : user ? (
              <div className="space-y-3">
                <div className="rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-color)] p-3.5 flex items-center gap-3">
                  {user.photoURL ? (
                    <img
                      src={user.photoURL}
                      alt=""
                      className="w-10 h-10 rounded-full border border-[var(--border-strong)] shrink-0 object-cover"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-[var(--bg-surface)] border border-[var(--border-strong)] flex items-center justify-center text-sm font-bold text-[var(--text-primary)] shrink-0">
                      {(user.displayName || user.email || 'P').slice(0, 1).toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-semibold text-[var(--text-primary)] truncate">
                      {user.displayName || user.email}
                    </div>
                    <div className="text-[11px] text-[var(--accent-win)] flex items-center gap-1">
                      <Cloud className="w-3 h-3 shrink-0" aria-hidden="true" />
                      <span>{t.authSyncedBadge}</span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    disabled={syncingCloud}
                    onClick={onSyncNow}
                    className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-strong)] text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] transition-colors cursor-pointer disabled:opacity-60"
                  >
                    <RefreshCw
                      className={`w-3.5 h-3.5 ${syncingCloud ? 'animate-spin' : ''}`}
                      aria-hidden="true"
                    />
                    <span>{syncingCloud ? t.authSyncing : t.authSyncNowBtn}</span>
                  </button>
                  <button
                    type="button"
                    onClick={onSignOut}
                    className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-strong)] text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] transition-colors cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t.authSignOutBtn}</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-color)] p-4 space-y-1">
                  <div className="text-sm font-semibold text-[var(--text-primary)]">
                    {t.authNotSignedInTitle}
                  </div>
                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                    {t.authNotSignedInDesc}
                  </p>
                </div>
                <button
                  type="button"
                  data-google-signin="true"
                  onClick={onSignIn}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[var(--cta-bg)] text-[var(--cta-fg)] text-xs sm:text-sm font-semibold hover:bg-[var(--cta-hover)] active:scale-[0.98] transition-all cursor-pointer"
                >
                  <LogIn className="w-4 h-4" aria-hidden="true" />
                  <span>{t.authSignInBtn}</span>
                </button>
              </div>
            )}

            <div className="rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-color)] px-3.5 py-2.5 flex items-center justify-between text-xs">
              <span className="flex items-center gap-1.5 text-[var(--text-secondary)]">
                <Globe className="w-3.5 h-3.5 text-[var(--text-muted)]" aria-hidden="true" />
                {t.settingsOnlineRecord}
              </span>
              <span className="font-mono font-semibold text-[var(--text-primary)] tabular-nums">
                {t.wdlShort(onlineStats.wins, onlineStats.draws, onlineStats.losses)}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setShowDetails((prev) => !prev)}
              className="w-full py-2 px-3 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-color)] text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] transition-colors cursor-pointer"
            >
              {t.settingsOpenOnlineSetup}
            </button>

            {showDetails && (
              <div className="rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-color)] p-3.5 space-y-2 text-[11px] text-[var(--text-secondary)] leading-relaxed">
                <p>{t.onlineWebAppTip}</p>
                <div className="pt-2 border-t border-[var(--border-color)] space-y-1 font-mono text-[var(--text-muted)]">
                  <div>{t.onlineProjectLabel}: {FIREBASE_PROJECT_ID}</div>
                  <div className="break-all">{t.onlineDbLabel}: {FIREBASE_DATABASE_ID}</div>
                </div>
                <button
                  type="button"
                  onClick={handleCopyDomains}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-strong)] text-xs font-medium text-[var(--text-primary)] cursor-pointer"
                >
                  {copiedDomains ? <Check className="w-3.5 h-3.5 text-[var(--accent-win)]" aria-hidden="true" /> : <Copy className="w-3.5 h-3.5" aria-hidden="true" />}
                  {copiedDomains ? t.onlineCopiedDomains : t.onlineCopyDomainsBtn}
                </button>
              </div>
            )}

            <hr className="border-[var(--border-color)]" />

            {/* Danger Zone (Real Delete Account) */}
            <div className="space-y-2">
              <h3 className="text-xs font-semibold text-[var(--accent-loss)]">
                {t.settingsDangerZone}
              </h3>
              <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                {t.settingsDangerDesc}
              </p>
              <button
                type="button"
                disabled={!user || deleting}
                onClick={() => setConfirmingDelete(true)}
                className={`w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-[var(--accent-loss)]/45 text-xs sm:text-sm font-medium text-[var(--accent-loss)] transition-colors ${
                  user && !deleting
                    ? 'hover:bg-[var(--mark-x-bg)] cursor-pointer'
                    : 'opacity-55 cursor-not-allowed'
                }`}
              >
                <Trash2 className="w-4 h-4" aria-hidden="true" />
                <span>{user ? t.authDeleteRealBtn : t.settingsDeleteAccountBtn}</span>
              </button>
            </div>
          </section>

          {/* 5. About Card */}
          <section className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-color)] p-5 space-y-2 shadow-sm">
            <h2 className="text-sm font-semibold text-[var(--text-primary)] flex items-center gap-2">
              <Info className="w-4 h-4 text-[var(--text-muted)]" aria-hidden="true" />
              {t.settingsAboutSection}
            </h2>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm text-[var(--text-secondary)]">
              <span className="font-mono">{t.settingsVersionLabel}</span>
              <span>Minimax Alpha-Beta Pruning</span>
            </div>
          </section>
        </div>
      </div>

      {/* Delete Account Confirmation Modal (never uses window.confirm) */}
      {confirmingDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[var(--backdrop-scrim)]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-account-title"
          onClick={(e) => {
            if (e.target === e.currentTarget && !deleting) setConfirmingDelete(false);
          }}
        >
          <div className="w-full max-w-md bg-[var(--bg-surface)] rounded-2xl border border-[var(--border-strong)] shadow-xl p-6 space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-[var(--mark-x-bg)] border border-[var(--accent-loss)]/40 flex items-center justify-center shrink-0">
                <Trash2 className="w-5 h-5 text-[var(--accent-loss)]" aria-hidden="true" />
              </div>
              <div className="space-y-1">
                <h2
                  id="delete-account-title"
                  className="font-display text-lg font-bold text-[var(--text-primary)]"
                >
                  {t.authDeleteConfirmTitle}
                </h2>
                <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                  {t.authDeleteConfirmDesc}
                </p>
              </div>
            </div>
            <div className="flex flex-col-reverse sm:flex-row justify-end gap-2.5 pt-2">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setConfirmingDelete(false)}
                className="px-4 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-strong)] text-xs sm:text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] cursor-pointer disabled:opacity-50"
              >
                {t.cancelBtn}
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleConfirmDelete}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--accent-loss)] text-white text-xs sm:text-sm font-semibold hover:opacity-90 cursor-pointer disabled:opacity-60"
              >
                {deleting && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
                <span>{deleting ? t.authDeleting : t.authDeleteConfirmBtn}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
