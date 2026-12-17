import { memo, useCallback, useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import { HeartHandshake, Sparkles } from 'lucide-react';
import { WALIMA_CONFIG } from '../../config/walima';
import type { Language } from '../../i18n/translations';
import { TRANSLATIONS } from '../../i18n/translations';
import type { StoryCheckpointId } from '../../hooks/useStoryAutoScroll';

interface QuranDuaCardProps {
  language: Language;
  isCheckpointActive: boolean;
  onCompleteCheckpoint: (id: StoryCheckpointId) => void;
}

export const QuranDuaCard = memo(function QuranDuaCard({
  language,
  isCheckpointActive,
  onCompleteCheckpoint,
}: QuranDuaCardProps) {
  const copy = TRANSLATIONS[language].quran;
  const [blessingCount, setBlessingCount] = useState<number>(WALIMA_CONFIG.initialBlessings);
  const [hasSaidAmeen, setHasSaidAmeen] = useState(false);
  const [isSending, setIsSending] = useState(false);

  useEffect(() => {
    let active = true;
    fetch('/api/blessings')
      .then(async (res) => {
        if (!res.ok) {
          console.error('[Walima DB] /api/blessings failed:', res.status, await res.text());
          return null;
        }
        return (await res.json()) as {
          count?: number;
          dbConnected?: boolean;
          dbReason?: string;
        };
      })
      .then((data) => {
        if (active && data) {
          if (typeof data.count === 'number') {
            setBlessingCount(data.count);
          }
          if (data.dbConnected === false && data.dbReason) {
            console.warn('[Walima DB] Blessings API fallback active:', data.dbReason);
          }
        }
      })
      .catch(() => {
        // Keep seeded initial count if offline/local without API middleware
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSayAmeen = useCallback(async () => {
    if (isSending) return;

    if (!hasSaidAmeen) {
      setHasSaidAmeen(true);
      setBlessingCount((prev) => prev + 1);
      setIsSending(true);

      try {
        void confetti({
          particleCount: 38,
          spread: 60,
          origin: { y: 0.65 },
          colors: ['#d4af6a', '#4e2961', '#d9b2ad', '#f7e6c4'],
          disableForReducedMotion: true,
        });
      } catch {
        // Ignore confetti errors
      }

      try {
        const res = await fetch('/api/blessings', { method: 'POST' });
        if (res.ok) {
          const data = (await res.json()) as { count?: number };
          if (typeof data.count === 'number') {
            setBlessingCount(data.count);
          }
        }
      } catch {
        // Optimistic increment already displayed
      } finally {
        setIsSending(false);
      }
    }

    onCompleteCheckpoint('chapter-quran');
  }, [hasSaidAmeen, isSending, onCompleteCheckpoint]);

  return (
    <section id="chapter-quran" className="relative z-20 px-4 py-6">
      <div
        className={`bg-velvet-card mx-auto max-w-3xl rounded-3xl border-2 border-[#d4af6a]/70 px-6 py-8 sm:px-10 sm:py-10 text-center transition-all duration-300 ${
          isCheckpointActive ? 'checkpoint-active-ring scale-[1.01]' : ''
        }`}
      >
        <div className="inline-flex items-center gap-2 rounded-full border border-[#d4af6a]/55 bg-[#24122e] px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#e8ca8e]">
          <Sparkles className="h-3 w-3" />
          <span className={language === 'ur' ? 'font-urdu text-sm tracking-normal' : ''}>
            {copy.chapterLabel}
          </span>
        </div>

        <p
          dir="rtl"
          lang="ar"
          className="mt-5 font-arabic text-2xl sm:text-[26px] leading-[2.05] text-rosegold-gradient"
        >
          {copy.verseArabic}
        </p>

        <p
          dir={language === 'ur' ? 'rtl' : 'ltr'}
          className={`mt-2 text-xs font-semibold tracking-widest text-[#e6ba8a]/85 ${
            language === 'ur' ? 'font-urdu text-sm tracking-normal' : 'uppercase'
          }`}
        >
          {copy.verseReference}
        </p>

        <p
          dir={language === 'ur' ? 'rtl' : 'ltr'}
          className={`mt-4 text-sm sm:text-base text-[#fae0d4]/90 ${
            language === 'ur' ? 'font-urdu text-base' : 'font-editorial italic text-lg leading-relaxed'
          }`}
        >
          {copy.verseTranslation}
        </p>

        <div className="my-5 h-px w-full bg-gradient-to-r from-transparent via-[#e6ba8a]/35 to-transparent" />

        <p
          dir={language === 'ur' ? 'rtl' : 'ltr'}
          className={`text-xs sm:text-sm text-[#d89f8a] ${
            language === 'ur' ? 'font-urdu text-sm' : ''
          }`}
        >
          {copy.duaPrompt}
        </p>

        <div className="mt-5 flex flex-col items-center gap-3">
          <button
            type="button"
            onClick={() => void handleSayAmeen()}
            className={`inline-flex items-center gap-2.5 rounded-full px-6 py-3 text-sm font-semibold shadow-lg transition-all duration-200 active:scale-95 cursor-pointer ${
              hasSaidAmeen
                ? 'border border-[#d4af6a]/75 bg-[#24122e] text-[#f7e6c4]'
                : 'border border-[#e8ca8e]/75 bg-gradient-to-r from-[#2d1538] via-[#4e2961] to-[#351a44] text-[#fcf5f1] hover:brightness-110'
            }`}
          >
            <HeartHandshake className="h-4 w-4 text-[#fae0d4]" />
            <span className={language === 'ur' ? 'font-urdu text-base leading-none' : ''}>
              {hasSaidAmeen ? copy.ameenSaidBtn : copy.sayAmeenBtn}
            </span>
          </button>

          <div className="inline-flex items-center gap-2 rounded-full bg-black/25 px-4 py-1.5 text-xs text-[#fae0d4]/85">
            <span className="font-bold text-[#e6ba8a] tabular-nums">{blessingCount}</span>
            <span className={language === 'ur' ? 'font-urdu text-xs' : ''}>
              {copy.blessingCountLabel}
            </span>
          </div>

          {hasSaidAmeen && (
            <p
              dir={language === 'ur' ? 'rtl' : 'ltr'}
              className={`text-xs text-[#e6ba8a] ${language === 'ur' ? 'font-urdu text-sm' : ''}`}
            >
              {copy.ameenToast}
            </p>
          )}
        </div>
      </div>
    </section>
  );
});
