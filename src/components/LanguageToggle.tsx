import { getTranslations } from '../game/i18n';
import type { Language } from '../game/types';

interface LanguageToggleProps {
  language: Language;
  onChangeLanguage: (language: Language) => void;
  className?: string;
}

const OPTIONS: readonly { id: Language; label: string; title: string }[] = [
  { id: 'vi', label: 'VI', title: 'Tiếng Việt' },
  { id: 'en', label: 'EN', title: 'English' },
];

export function LanguageToggle({
  language,
  onChangeLanguage,
  className = '',
}: LanguageToggleProps) {
  const t = getTranslations(language);

  return (
    <div
      role="group"
      aria-label={t.languageSwitchAria}
      data-testid="language-toggle"
      className={`inline-flex items-center h-10 p-1 rounded-xl bg-[var(--bg-track)] border border-[var(--border-strong)] shrink-0 ${className}`}
    >
      {OPTIONS.map((opt) => {
        const active = language === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            title={opt.title}
            aria-label={opt.title}
            aria-pressed={active}
            data-lang-option={opt.id}
            onClick={() => onChangeLanguage(opt.id)}
            className={`h-full px-2.5 rounded-lg text-xs font-semibold tracking-wide transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring-focus)] ${
              active
                ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
