import { Languages } from 'lucide-react';
import type { Language } from '../game/types';

interface LanguageSwitcherProps {
  language: Language;
  onChangeLanguage: (lang: Language) => void;
}

export function LanguageSwitcher({ language, onChangeLanguage }: LanguageSwitcherProps) {
  return (
    <div
      className="inline-flex items-center gap-0.5 p-0.5 rounded-xl bg-[var(--bg-track)] border border-[var(--border-color)] shrink-0"
      role="group"
      aria-label={language === 'en' ? 'Select language' : 'Chọn ngôn ngữ'}
    >
      <span className="pl-1.5 pr-0.5 text-[var(--text-muted)]" aria-hidden="true">
        <Languages className="w-3.5 h-3.5" />
      </span>
      <button
        type="button"
        data-lang-option="vi"
        aria-pressed={language === 'vi'}
        aria-label="Tiếng Việt"
        onClick={() => onChangeLanguage('vi')}
        className={`px-2 py-1 text-xs font-medium rounded-lg transition-all duration-150 cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring-focus)] ${
          language === 'vi'
            ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm font-semibold'
            : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
        }`}
      >
        VI
      </button>
      <button
        type="button"
        data-lang-option="en"
        aria-pressed={language === 'en'}
        aria-label="English"
        onClick={() => onChangeLanguage('en')}
        className={`px-2 py-1 text-xs font-medium rounded-lg transition-all duration-150 cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring-focus)] ${
          language === 'en'
            ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm font-semibold'
            : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
        }`}
      >
        EN
      </button>
    </div>
  );
}
