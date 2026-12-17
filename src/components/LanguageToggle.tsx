import { memo } from 'react';
import { Languages } from 'lucide-react';
import type { Language } from '../i18n/translations';
import { TRANSLATIONS } from '../i18n/translations';

interface LanguageToggleProps {
  language: Language;
  onToggle: () => void;
}

/**
 * Top-right bilingual toggle positioned with clear spacing away from both right hanging lanterns.
 */
export const LanguageToggle = memo(function LanguageToggle({ language, onToggle }: LanguageToggleProps) {
  const copy = TRANSLATIONS[language];

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={language === 'en' ? 'Switch to Urdu' : 'Switch to English'}
      className="fixed top-4 right-16 sm:right-20 md:right-28 z-50 inline-flex items-center gap-2 rounded-full border border-[#d4af6a]/65 bg-[#24122e]/90 px-3.5 py-2 text-xs font-semibold tracking-wide text-[#fcf5f1] shadow-[0_8px_24px_rgba(0,0,0,0.45)] transition-all duration-200 hover:border-[#f7e6c4] hover:bg-[#351a44] active:scale-95 cursor-pointer"
    >
      <Languages className="h-3.5 w-3.5 text-[#e8ca8e]" />
      <span className={language === 'en' ? 'font-urdu text-[13px] leading-none pt-0.5' : 'font-sans'}>
        {copy.langToggleLabel}
      </span>
    </button>
  );
});
