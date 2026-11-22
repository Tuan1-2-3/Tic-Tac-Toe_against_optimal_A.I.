import { useEffect, useState } from 'react';
import { WifiOff } from 'lucide-react';
import { getTranslations } from '../game/i18n';
import type { Language } from '../game/types';

export function useOnlineStatus(): boolean {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return isOnline;
}

export function OfflineIndicator({ language = 'vi' }: { language?: Language }) {
  const isOnline = useOnlineStatus();
  const t = getTranslations(language);

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-strong)] px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] shadow-lg"
    >
      <WifiOff className="w-3.5 h-3.5 text-[var(--accent-warn)] shrink-0" aria-hidden="true" />
      <span>{t.offlineToast}</span>
    </div>
  );
}
