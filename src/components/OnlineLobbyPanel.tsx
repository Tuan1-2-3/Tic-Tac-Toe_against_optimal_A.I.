import { useState } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  Globe,
  Loader2,
  Lock,
  LogIn,
  LogOut,
  Plus,
  RotateCcw,
  Sparkles,
  Users,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import { getTranslations } from '../game/i18n';
import type { OnlineRoom } from '../game/online';
import { isValidRoomCode } from '../game/stats';
import type { Language, OnlineStats } from '../game/types';

interface OnlineLobbyPanelProps {
  language: Language;
  user: User | null;
  authLoading: boolean;
  authError: string | null;
  onlineError: string | null;
  onlineBusy: boolean;
  onlineStats: OnlineStats;
  publicRooms: OnlineRoom[];
  activeRoom: OnlineRoom | null;
  onSignIn: () => void;
  onSignOut: () => void;
  onQuickMatch: () => void;
  onCreateRoom: (publicRoom: boolean) => void;
  onJoinByCode: (roomCode: string) => void;
  onLeaveRoom: () => void;
  onPlayOffline: () => void;
}

function copyText(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    return navigator.clipboard
      .writeText(text)
      .then(() => true)
      .catch(() => fallbackCopy(text));
  }
  return Promise.resolve(fallbackCopy(text));
}

function fallbackCopy(text: string): boolean {
  try {
    const el = document.createElement('textarea');
    el.value = text;
    el.setAttribute('readonly', '');
    el.style.position = 'fixed';
    el.style.opacity = '0';
    document.body.appendChild(el);
    el.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(el);
    return ok;
  } catch {
    return false;
  }
}

export function OnlineLobbyPanel({
  language,
  user,
  authLoading,
  authError,
  onlineError,
  onlineBusy,
  onlineStats,
  publicRooms,
  activeRoom,
  onSignIn,
  onSignOut,
  onQuickMatch,
  onCreateRoom,
  onJoinByCode,
  onLeaveRoom,
  onPlayOffline,
}: OnlineLobbyPanelProps) {
  const t = getTranslations(language);
  const [joinCode, setJoinCode] = useState('');
  const [copiedCode, setCopiedCode] = useState(false);

  const handleCopyCode = async (code: string) => {
    const ok = await copyText(code);
    if (ok) {
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 1800);
    }
  };

  const handleJoinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = joinCode.trim().toUpperCase();
    if (!isValidRoomCode(cleaned) || onlineBusy) return;
    onJoinByCode(cleaned);
  };

  const combinedError = onlineError || authError;

  if (authLoading) {
    return (
      <div
        data-testid="online-lobby-card"
        className="w-full max-w-[460px] rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-color)] p-7 shadow-sm flex flex-col items-center justify-center gap-3 min-h-[240px]"
      >
        <Loader2 className="w-6 h-6 animate-spin text-[var(--text-muted)]" aria-hidden="true" />
        <p className="text-sm text-[var(--text-secondary)]">{t.authSigningIn}</p>
      </div>
    );
  }

  // Signed-out state: real Google Sign-In
  if (!user) {
    return (
      <div
        data-testid="online-lobby-card"
        className="w-full max-w-[460px] rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-color)] p-6 sm:p-7 shadow-sm space-y-5"
      >
        <div className="flex items-start gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-color)] flex items-center justify-center shrink-0">
            <Globe className="w-5 h-5 text-[var(--mark-o)]" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <h1 className="font-display text-xl font-bold text-[var(--text-primary)]">
              {t.onlineLobbyTitle}
            </h1>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
              {t.authNotSignedInDesc}
            </p>
          </div>
        </div>

        {combinedError && (
          <div
            role="alert"
            className="rounded-xl bg-[var(--mark-x-bg)] border border-[var(--accent-loss)]/40 p-3 flex items-start gap-2.5 text-xs text-[var(--accent-loss)] leading-relaxed"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{combinedError}</span>
          </div>
        )}

        <div className="space-y-2.5">
          <button
            type="button"
            data-google-signin="true"
            disabled={onlineBusy}
            onClick={onSignIn}
            className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[var(--cta-bg)] text-[var(--cta-fg)] text-sm font-semibold hover:bg-[var(--cta-hover)] active:scale-[0.98] transition-all cursor-pointer disabled:opacity-60"
          >
            {onlineBusy ? (
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            ) : (
              <LogIn className="w-4 h-4" aria-hidden="true" />
            )}
            <span>{onlineBusy ? t.authSigningIn : t.authSignInBtn}</span>
          </button>
          <button
            type="button"
            onClick={onPlayOffline}
            className="w-full py-2.5 px-4 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-strong)] text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] transition-colors cursor-pointer"
          >
            {t.onlinePlayOfflineBtn}
          </button>
        </div>

        <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
          {t.onlineWebAppTip}
        </p>
      </div>
    );
  }

  // Waiting room state (host waiting for guest to join)
  if (activeRoom && activeRoom.status === 'waiting') {
    return (
      <div
        data-testid="online-waiting-card"
        className="w-full max-w-[460px] rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-color)] p-6 sm:p-7 shadow-sm space-y-5"
      >
        <div className="flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-color)] text-xs font-medium text-[var(--text-secondary)]">
            {activeRoom.publicRoom ? (
              <Globe className="w-3.5 h-3.5 text-[var(--mark-o)]" aria-hidden="true" />
            ) : (
              <Lock className="w-3.5 h-3.5 text-[var(--accent-warn)]" aria-hidden="true" />
            )}
            {activeRoom.publicRoom ? t.onlineRoomPublicTag : t.onlineRoomPrivateTag}
          </span>
          <Loader2 className="w-4 h-4 animate-spin text-[var(--text-muted)]" aria-hidden="true" />
        </div>

        <div className="space-y-1">
          <h1 className="font-display text-xl font-bold text-[var(--text-primary)]">
            {t.onlineWaitingTitle}
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
            {t.onlineWaitingDesc}
          </p>
        </div>

        <div className="rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-strong)] p-4 flex items-center justify-between gap-3">
          <div>
            <div className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
              {t.onlineRoomCodeLabel}
            </div>
            <div
              data-testid="online-room-code"
              className="font-mono text-3xl font-bold tracking-[0.2em] text-[var(--text-primary)] tabular-nums"
            >
              {activeRoom.roomCode}
            </div>
          </div>
          <button
            type="button"
            onClick={() => handleCopyCode(activeRoom.roomCode)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[var(--cta-bg)] text-[var(--cta-fg)] text-xs font-semibold hover:bg-[var(--cta-hover)] transition-colors cursor-pointer whitespace-nowrap"
          >
            {copiedCode ? (
              <Check className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <Copy className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            <span>{copiedCode ? t.onlineCopiedCode : t.onlineCopyCodeBtn}</span>
          </button>
        </div>

        {combinedError && (
          <div
            role="alert"
            className="rounded-xl bg-[var(--mark-x-bg)] border border-[var(--accent-loss)]/40 p-3 flex items-start gap-2.5 text-xs text-[var(--accent-loss)]"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{combinedError}</span>
          </div>
        )}

        <button
          type="button"
          onClick={onLeaveRoom}
          className="w-full py-2.5 px-4 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-strong)] text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] transition-colors cursor-pointer"
        >
          {t.onlineLeaveRoomBtn}
        </button>
      </div>
    );
  }

  // Abandoned room notice
  if (activeRoom && activeRoom.status === 'abandoned') {
    return (
      <div
        data-testid="online-abandoned-card"
        className="w-full max-w-[460px] rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-color)] p-6 sm:p-7 shadow-sm space-y-5"
      >
        <div className="space-y-1.5">
          <h1 className="font-display text-xl font-bold text-[var(--text-primary)]">
            {t.onlineOpponentLeftTitle}
          </h1>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
            {t.onlineOpponentLeftDesc}
          </p>
        </div>
        <button
          type="button"
          onClick={onLeaveRoom}
          className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[var(--cta-bg)] text-[var(--cta-fg)] text-sm font-semibold hover:bg-[var(--cta-hover)] transition-colors cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
          <span>{t.onlineBackToLobbyBtn}</span>
        </button>
      </div>
    );
  }

  const openOtherRooms = publicRooms.filter((r) => r.hostUid !== user.uid);

  // Main Online Lobby (signed in, no active room)
  return (
    <div
      data-testid="online-lobby-card"
      className="w-full max-w-[480px] rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-color)] p-5 sm:p-6 shadow-sm space-y-5"
    >
      {/* Signed-in user summary */}
      <div className="flex items-center justify-between gap-3 pb-3 border-b border-[var(--border-color)]">
        <div className="flex items-center gap-3 min-w-0">
          {user.photoURL ? (
            <img
              src={user.photoURL}
              alt=""
              className="w-9 h-9 rounded-full border border-[var(--border-strong)] shrink-0 object-cover"
              referrerPolicy="no-referrer"
            />
          ) : (
            <div className="w-9 h-9 rounded-full bg-[var(--bg-subtle)] border border-[var(--border-strong)] flex items-center justify-center text-sm font-bold text-[var(--text-primary)] shrink-0">
              {(user.displayName || user.email || 'P').slice(0, 1).toUpperCase()}
            </div>
          )}
          <div className="min-w-0">
            <div className="text-sm font-semibold text-[var(--text-primary)] truncate">
              {user.displayName || user.email}
            </div>
            <div className="text-[11px] font-mono text-[var(--text-muted)] tabular-nums">
              {t.wdlShort(onlineStats.wins, onlineStats.draws, onlineStats.losses)}
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={onSignOut}
          title={t.authSignOutBtn}
          aria-label={t.authSignOutBtn}
          className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-color)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors cursor-pointer shrink-0"
        >
          <LogOut className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      {combinedError && (
        <div
          role="alert"
          className="rounded-xl bg-[var(--mark-x-bg)] border border-[var(--accent-loss)]/40 p-3 flex items-start gap-2.5 text-xs text-[var(--accent-loss)] leading-relaxed"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{combinedError}</span>
        </div>
      )}

      {/* Primary Quick Match & Create Room buttons */}
      <div className="space-y-2.5">
        <button
          type="button"
          data-online-quickmatch="true"
          disabled={onlineBusy}
          onClick={onQuickMatch}
          className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[var(--cta-bg)] text-[var(--cta-fg)] text-sm font-semibold hover:bg-[var(--cta-hover)] active:scale-[0.98] transition-all cursor-pointer disabled:opacity-60"
        >
          {onlineBusy ? (
            <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
          ) : (
            <Sparkles className="w-4 h-4" aria-hidden="true" />
          )}
          <span>{onlineBusy ? t.onlineFindingMatch : t.onlineQuickMatchBtn}</span>
        </button>
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            disabled={onlineBusy}
            onClick={() => onCreateRoom(false)}
            className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-strong)] text-xs sm:text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap"
          >
            <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{t.onlineCreatePrivateBtn}</span>
          </button>
          <button
            type="button"
            disabled={onlineBusy}
            onClick={() => onCreateRoom(true)}
            className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-strong)] text-xs sm:text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{t.onlineCreatePublicBtn}</span>
          </button>
        </div>
      </div>

      {/* Join by 6-char room code */}
      <form onSubmit={handleJoinSubmit} className="space-y-2">
        <label
          htmlFor="join-room-code-input"
          className="block text-xs font-semibold text-[var(--text-secondary)]"
        >
          {t.onlineJoinCodeLabel}
        </label>
        <div className="flex gap-2">
          <input
            id="join-room-code-input"
            type="text"
            maxLength={6}
            value={joinCode}
            onChange={(e) => setJoinCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))}
            placeholder={t.onlineJoinCodePlaceholder}
            className="flex-1 min-w-0 px-3.5 py-2 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-strong)] font-mono text-sm tracking-widest uppercase text-[var(--text-primary)] placeholder:text-[var(--text-subtle)] focus:outline-none focus:ring-2 focus:ring-[var(--ring-focus)]"
          />
          <button
            type="submit"
            disabled={!isValidRoomCode(joinCode) || onlineBusy}
            className="px-4 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-strong)] text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap"
          >
            {t.onlineJoinBtn}
          </button>
        </div>
      </form>

      {/* Open Public Waiting Rooms */}
      <div className="space-y-2 pt-2 border-t border-[var(--border-color)]">
        <div className="flex items-center justify-between text-xs font-semibold text-[var(--text-secondary)]">
          <span className="flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5" aria-hidden="true" />
            {t.onlinePublicRoomsTitle}
          </span>
          <span className="font-mono text-[var(--text-muted)] tabular-nums">
            {openOtherRooms.length}
          </span>
        </div>

        {openOtherRooms.length === 0 ? (
          <p className="text-xs text-[var(--text-subtle)] py-1.5 leading-relaxed">
            {t.onlineNoPublicRooms}
          </p>
        ) : (
          <ul className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
            {openOtherRooms.map((room) => (
              <li key={room.roomCode}>
                <button
                  type="button"
                  disabled={onlineBusy}
                  onClick={() => onJoinByCode(room.roomCode)}
                  className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-color)] hover:border-[var(--border-cell-hover)] hover:bg-[var(--bg-surface-hover)] transition-colors cursor-pointer text-xs"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="font-mono font-bold text-[var(--text-primary)] tracking-wider">
                      {room.roomCode}
                    </span>
                    <span className="text-[var(--text-muted)] truncate">{room.hostName}</span>
                  </div>
                  <span className="font-semibold text-[var(--accent-win)] shrink-0">
                    {t.onlineJoinBtn}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
