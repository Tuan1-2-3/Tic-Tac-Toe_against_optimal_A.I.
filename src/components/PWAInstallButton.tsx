import { useEffect, useState } from 'react';
import { Check, Copy, Download, Share2, Smartphone, X } from 'lucide-react';
import { getTranslations } from '../game/i18n';
import type { Language } from '../game/types';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'title' | 'header';
  language?: Language;
}

export function PWAInstallButton({ variant = 'header', language = 'vi' }: PWAInstallButtonProps) {
  const t = getTranslations(language);
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);

  useEffect(() => {
    if (!showGuide) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setShowGuide(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showGuide]);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (accepted) return;
    }
    setCopyError(false);
    setShowGuide(true);
  };

  const handleCopyLink = async () => {
    if (typeof window === 'undefined') return;
    const url = window.location.href;
    setCopyError(false);
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2000);
        return;
      }
      throw new Error('Clipboard API unavailable');
    } catch {
      try {
        const textArea = document.createElement('textarea');
        textArea.value = url;
        textArea.setAttribute('readonly', '');
        textArea.style.position = 'fixed';
        textArea.style.opacity = '0';
        document.body.appendChild(textArea);
        textArea.select();
        const ok = document.execCommand('copy');
        document.body.removeChild(textArea);
        if (ok) {
          setCopied(true);
          window.setTimeout(() => setCopied(false), 2000);
        } else {
          setCopyError(true);
        }
      } catch {
        setCopyError(true);
      }
    }
  };

  return (
    <>
      <button
        type="button"
        data-testid="pwa-install-button"
        onClick={handleClick}
        aria-label={isInstallable ? t.pwaInstallNativeAria : t.pwaInstallAria}
        className={
          variant === 'title'
            ? 'inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-strong)] text-[var(--text-primary)] font-medium text-sm sm:text-base hover:bg-[var(--bg-surface-hover)] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring-focus)]'
            : 'inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-strong)] text-xs sm:text-sm font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring-focus)]'
        }
      >
        <Download className="w-4 h-4" aria-hidden="true" />
        <span>{variant === 'title' ? t.pwaInstallTitleBtn : t.pwaInstallHeaderBtn}</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[var(--backdrop-scrim)]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-install-guide-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowGuide(false);
          }}
        >
          <div className="w-full max-w-md bg-[var(--bg-surface)] rounded-2xl border border-[var(--border-strong)] shadow-xl p-6 space-y-4 animate-settle-in">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[var(--accent-win-bg)] border border-[var(--accent-win-border)] text-[var(--accent-win)] flex items-center justify-center shrink-0">
                  <Smartphone className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <h2
                    id="pwa-install-guide-title"
                    className="font-display text-lg font-bold text-[var(--text-primary)]"
                  >
                    {t.pwaModalTitle}
                  </h2>
                  <p className="text-xs text-[var(--text-muted)]">{t.pwaModalSub}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label={t.pwaCloseAria}
                className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {isIOS ? (
              <div className="rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-color)] p-4 text-sm text-[var(--text-secondary)] space-y-2 leading-relaxed">
                <p className="font-semibold text-[var(--text-primary)] flex items-center gap-2">
                  <Share2 className="w-4 h-4 text-[var(--mark-o)]" aria-hidden="true" />
                  {t.pwaIosHeading}
                </p>
                <ol className="list-decimal list-inside space-y-1 text-xs sm:text-sm">
                  <li>{t.pwaIosStep1}</li>
                  <li>{t.pwaIosStep2}</li>
                </ol>
              </div>
            ) : (
              <div className="rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-color)] p-4 text-sm text-[var(--text-secondary)] space-y-2 leading-relaxed">
                <p className="font-semibold text-[var(--text-primary)]">{t.pwaDesktopHeading}</p>
                <ol className="list-decimal list-inside space-y-1 text-xs sm:text-sm">
                  <li>{t.pwaDesktopStep1}</li>
                  <li>{t.pwaDesktopStep2}</li>
                </ol>
              </div>
            )}

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={handleCopyLink}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--cta-bg)] text-[var(--cta-fg)] text-sm font-semibold hover:bg-[var(--cta-hover)] transition-colors cursor-pointer whitespace-nowrap"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4" aria-hidden="true" />
                    <span>{t.pwaCopiedLink}</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" aria-hidden="true" />
                    <span>{t.pwaCopyLink}</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="inline-flex items-center justify-center px-4 py-2.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-strong)] text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] transition-colors cursor-pointer whitespace-nowrap"
              >
                {t.closeBtn}
              </button>
            </div>
            {copyError && (
              <p className="text-xs text-[var(--accent-loss)]" role="alert">
                {t.pwaCopyFailed}
              </p>
            )}
          </div>
        </div>
      )}
    </>
  );
}
