import { memo, useCallback, useEffect, useMemo, useState } from 'react';
import confetti from 'canvas-confetti';
import { CalendarHeart, Eye, Heart, MoonStar, Sparkles } from 'lucide-react';
import { WALIMA_CONFIG } from '../../config/walima';
import type { Language } from '../../i18n/translations';
import { TRANSLATIONS } from '../../i18n/translations';
import type { StoryCheckpointId } from '../../hooks/useStoryAutoScroll';

interface SaveTheDateSectionProps {
  language: Language;
  isCheckpointActive: boolean;
  onCompleteCheckpoint: (id: StoryCheckpointId) => void;
}

interface TimeRemaining {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function calculateTimeRemaining(isoDate: string, startTime24: string): TimeRemaining {
  const target = new Date(`${isoDate}T${startTime24}:00`).getTime();
  const diff = target - Date.now();
  if (Number.isNaN(diff) || diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0 };
  }
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

const CountdownTicker = memo(function CountdownTicker({ language }: { language: Language }) {
  const isUr = language === 'ur';
  const [countdown, setCountdown] = useState<TimeRemaining>(() =>
    calculateTimeRemaining(WALIMA_CONFIG.isoDate, WALIMA_CONFIG.startTime24),
  );

  useEffect(() => {
    const interval = window.setInterval(() => {
      setCountdown(calculateTimeRemaining(WALIMA_CONFIG.isoDate, WALIMA_CONFIG.startTime24));
    }, 1000);
    return () => window.clearInterval(interval);
  }, []);

  const units = useMemo(
    () => [
      { label: isUr ? 'دن' : 'Days', value: countdown.days },
      { label: isUr ? 'گھنٹے' : 'Hours', value: countdown.hours },
      { label: isUr ? 'منٹ' : 'Mins', value: countdown.minutes },
      { label: isUr ? 'سیکنڈ' : 'Secs', value: countdown.seconds },
    ],
    [countdown.days, countdown.hours, countdown.minutes, countdown.seconds, isUr],
  );

  return (
    <div className="mt-6 pt-4 border-t border-[#d4af6a]/45">
      <p
        dir={isUr ? 'rtl' : 'ltr'}
        className={`text-center mb-3 text-[#592647] font-semibold ${
          isUr ? 'font-urdu text-sm' : 'text-[11px] uppercase tracking-[0.2em]'
        }`}
      >
        {isUr ? 'ولیمہ میں باقی وقت' : 'Countdown to Walima'}
      </p>
      <div className="grid grid-cols-4 gap-2 sm:gap-3">
        {units.map((unit) => (
          <div
            key={unit.label}
            className="rounded-2xl border border-[#d4af6a]/70 bg-[#24122e] py-2.5 text-center text-[#fcf5f1]"
          >
            <span className="block font-editorial text-xl sm:text-2xl font-bold text-[#f7e6c4] tabular-nums">
              {String(unit.value).padStart(2, '0')}
            </span>
            <span
              className={`block text-[#e8ca8e] ${
                isUr ? 'font-urdu text-[11px]' : 'text-[10px] uppercase tracking-widest'
              }`}
            >
              {unit.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
});

const WEEKDAYS_MONO = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

/**
 * Matches Wedding-Card 2-column `max-w-5xl` Save The Date layout:
 * Left card = Gregorian/Hijri switcher + Gold Seal to Unveil arch + floral candles;
 * Right card = March 2027 Monday-first monthly calendar highlighting day 31 + 4-box countdown.
 */
export const SaveTheDateSection = memo(function SaveTheDateSection({
  language,
  isCheckpointActive,
  onCompleteCheckpoint,
}: SaveTheDateSectionProps) {
  const copy = TRANSLATIONS[language].saveDate;
  const isUr = language === 'ur';
  const [isRevealed, setIsRevealed] = useState(false);
  const [calendarFormat, setCalendarFormat] = useState<'gregorian' | 'hijri'>('gregorian');

  const calendarMeta = useMemo(() => {
    const rawFirst = new Date(WALIMA_CONFIG.year, WALIMA_CONFIG.monthIndex, 1).getDay();
    const firstDayMondayFirst = (rawFirst + 6) % 7;
    const totalDays = new Date(WALIMA_CONFIG.year, WALIMA_CONFIG.monthIndex + 1, 0).getDate();
    const monthLabel = new Date(WALIMA_CONFIG.year, WALIMA_CONFIG.monthIndex, 1).toLocaleString(
      'en-US',
      { month: 'long', year: 'numeric' },
    );

    return {
      monthLabel,
      emptySlots: Array.from({ length: firstDayMondayFirst }),
      daysList: Array.from({ length: totalDays }, (_, idx) => idx + 1),
    };
  }, []);

  const handleReveal = useCallback(() => {
    if (!isRevealed) {
      setIsRevealed(true);
      try {
        void confetti({
          particleCount: 46,
          spread: 64,
          origin: { y: 0.58 },
          colors: ['#d4af6a', '#4e2961', '#d9b2ad', '#fcf5f1'],
          zIndex: 999,
        });
      } catch {
        // Non-critical
      }
    }
    onCompleteCheckpoint('save-the-date');
  }, [isRevealed, onCompleteCheckpoint]);

  const handleGregorian = useCallback(() => setCalendarFormat('gregorian'), []);
  const handleHijri = useCallback(() => setCalendarFormat('hijri'), []);

  return (
    <section id="save-the-date" className="relative z-20 px-4 py-8 sm:py-10">
      <div className="mx-auto max-w-5xl">
        <div className="mb-7 text-center">
          <h2
            dir={isUr ? 'rtl' : 'ltr'}
            className={`text-rosegold-gradient ${
              isUr ? 'font-urdu text-3xl sm:text-4xl font-bold' : 'font-editorial text-3xl sm:text-4xl'
            }`}
          >
            {copy.sectionTitle}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
          {/* Left Panel: Seal Reveal + Gregorian/Hijri Switcher */}
          <div
            className={`bg-cream-arch rounded-3xl border-2 p-6 sm:p-7 text-[#2d1538] shadow-lg flex flex-col items-center justify-between text-center transition-all ${
              isCheckpointActive && !isRevealed
                ? 'checkpoint-active-ring border-[#f7e6c4]'
                : 'border-[#d4af6a]/80'
            }`}
          >
            <div className="w-full flex items-center justify-between mb-3 gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#592647]">
                <CalendarHeart className="h-4 w-4 text-[#7a3b5c]" />
                <span className={isUr ? 'font-urdu text-sm tracking-normal' : ''}>
                  {isUr ? 'تقریبِ ولیمہ' : 'Walima Ceremony'}
                </span>
              </span>

              <div
                role="group"
                aria-label="Calendar format"
                className="inline-flex rounded-full border border-[#d4af6a]/75 bg-[#fcf5f1] p-0.5 text-[11px]"
              >
                <button
                  type="button"
                  onClick={handleGregorian}
                  aria-pressed={calendarFormat === 'gregorian'}
                  className={`rounded-full px-3 py-1 font-semibold transition-colors cursor-pointer ${
                    calendarFormat === 'gregorian'
                      ? 'bg-[#2d1538] text-[#f7e6c4]'
                      : 'text-[#592647] hover:text-[#2d1538]'
                  }`}
                >
                  {isUr ? 'عیسوی' : 'Gregorian'}
                </button>
                <button
                  type="button"
                  onClick={handleHijri}
                  aria-pressed={calendarFormat === 'hijri'}
                  className={`rounded-full px-3 py-1 font-semibold transition-colors cursor-pointer ${
                    calendarFormat === 'hijri'
                      ? 'bg-[#2d1538] text-[#f7e6c4]'
                      : 'text-[#592647] hover:text-[#2d1538]'
                  }`}
                >
                  {isUr ? 'ہجری' : 'Hijri'}
                </button>
              </div>
            </div>

            <div className="relative w-60 sm:w-68 rounded-t-[135px] rounded-b-2xl border-2 border-[#d4af6a]/80 bg-[#fcf5f1]/90 px-6 py-8 my-2">
              {!isRevealed ? (
                <button
                  type="button"
                  onClick={handleReveal}
                  aria-label={copy.tapToReveal}
                  className="group relative flex flex-col items-center justify-center w-full py-3 text-center cursor-pointer"
                >
                  <span className="relative flex h-16 w-16 items-center justify-center">
                    <span
                      aria-hidden="true"
                      className="absolute inset-0 animate-ping rounded-full border-2 border-[#d4af6a]/65"
                    />
                    <span className="relative flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#f7e6c4] bg-gradient-to-br from-[#f2dfb7] via-[#d4af6a] to-[#a67841] text-[#2d1538] shadow-[0_8px_22px_rgba(166,120,65,0.38)]">
                      <Eye className="h-7 w-7 stroke-[2]" />
                    </span>
                  </span>
                  <span
                    dir={isUr ? 'rtl' : 'ltr'}
                    className={`mt-4 font-semibold text-[#2d1538] ${
                      isUr ? 'font-urdu text-base' : 'font-editorial text-lg'
                    }`}
                  >
                    {copy.tapToReveal}
                  </span>
                  <span
                    dir={isUr ? 'rtl' : 'ltr'}
                    className={`mt-1 text-xs text-[#592647] ${isUr ? 'font-urdu' : ''}`}
                  >
                    {copy.revealedSub}
                  </span>
                </button>
              ) : (
                <div className="flex flex-col items-center">
                  {calendarFormat === 'gregorian' ? (
                    <>
                      <span className="font-editorial text-5xl font-bold text-[#2d1538] leading-none">
                        {WALIMA_CONFIG.dayOfMonth}
                      </span>
                      <span className="mt-1 font-editorial text-2xl font-semibold text-[#7a3b5c]">
                        03 · {WALIMA_CONFIG.year}
                      </span>
                      <span
                        dir={isUr ? 'rtl' : 'ltr'}
                        className={`mt-2 text-xs text-[#592647] ${isUr ? 'font-urdu text-sm' : ''}`}
                      >
                        {isUr ? WALIMA_CONFIG.gregorianDateDisplayUr : WALIMA_CONFIG.gregorianDateDisplayEn}
                      </span>
                    </>
                  ) : (
                    <>
                      <MoonStar className="h-6 w-6 text-[#7a3b5c] mb-2" />
                      <span
                        dir={isUr ? 'rtl' : 'ltr'}
                        className={`font-semibold text-[#2d1538] leading-snug ${
                          isUr ? 'font-urdu text-lg' : 'font-editorial text-xl'
                        }`}
                      >
                        {isUr ? WALIMA_CONFIG.hijriDateUr : WALIMA_CONFIG.hijriDateEn}
                      </span>
                    </>
                  )}
                  <span className="mt-3 inline-flex items-center gap-1 text-[11px] font-semibold text-[#7a3b5c]">
                    <Sparkles className="h-3 w-3" /> InshaAllah
                  </span>
                </div>
              )}
            </div>

            {/* Subtle Floral Candles Accent */}
            <svg viewBox="0 0 420 68" fill="none" aria-hidden="true" className="mx-auto w-full max-w-[240px]">
              {[46, 70, 344, 368].map((x, idx) => (
                <g key={x}>
                  <circle cx={x + 7} cy={idx % 2 === 0 ? 22 : 30} r="10" fill="rgba(212,175,106,0.28)" />
                  <rect
                    x={x}
                    y={idx % 2 === 0 ? 28 : 36}
                    width="14"
                    height={idx % 2 === 0 ? 32 : 24}
                    rx="3"
                    fill="#fcf5f1"
                    stroke="#d4af6a"
                    strokeWidth="0.9"
                  />
                </g>
              ))}
              <path d="M90 60 C130 46, 175 48, 210 56 C245 48, 290 46, 330 60" stroke="#b68d4c" strokeWidth="1.1" />
              {[138, 176, 210, 244, 282].map((fx, i) => (
                <circle key={fx} cx={fx} cy={i === 2 ? 50 : 54} r={i === 2 ? 8 : 6} fill="#fcf5f1" stroke="#d4af6a" />
              ))}
            </svg>
          </div>

          {/* Right Panel: Monthly Grid + 4-Box Countdown */}
          <div className="bg-cream-arch rounded-3xl border-2 border-[#d4af6a]/80 p-6 sm:p-7 text-[#2d1538] shadow-lg flex flex-col justify-between">
            <div>
              <div className="text-center mb-4">
                <h3 className="font-editorial text-xl sm:text-2xl font-bold uppercase tracking-[0.14em] text-[#2d1538]">
                  {calendarMeta.monthLabel}
                </h3>
                <p className="text-xs font-semibold text-[#592647] mt-0.5">
                  {isUr ? WALIMA_CONFIG.ceremonyTimeUr : WALIMA_CONFIG.ceremonyTimeEn} ·{' '}
                  {isUr ? WALIMA_CONFIG.venueNameUr : WALIMA_CONFIG.venueNameEn}
                </p>
              </div>

              <div className="grid grid-cols-7 gap-1 text-center text-xs font-bold text-[#7a3b5c] mb-2">
                {WEEKDAYS_MONO.map((d, idx) => (
                  <div key={idx} className="py-1">
                    {d}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-1 text-center text-xs sm:text-sm">
                {calendarMeta.emptySlots.map((_, idx) => (
                  <div key={`empty-${idx}`} aria-hidden="true" />
                ))}

                {calendarMeta.daysList.map((day) => {
                  const isWalima = day === WALIMA_CONFIG.dayOfMonth;
                  if (!isWalima) {
                    return (
                      <div
                        key={day}
                        className="flex h-9 sm:h-10 items-center justify-center rounded-full text-[#2d1538] hover:bg-[#e7cdc4]/65"
                      >
                        {day}
                      </div>
                    );
                  }

                  return (
                    <button
                      key={day}
                      type="button"
                      onClick={handleReveal}
                      aria-label={`${day}: ${copy.walimaDayBadge}`}
                      className="relative flex h-9 sm:h-10 items-center justify-center rounded-full bg-[#2d1538] text-[#f7e6c4] font-bold shadow-md ring-2 ring-[#d4af6a] cursor-pointer transition-transform hover:scale-105"
                    >
                      <span>{day}</span>
                      <Heart
                        aria-hidden="true"
                        className="absolute -top-1 -right-1 h-3.5 w-3.5 fill-[#d4af6a] text-[#d4af6a]"
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            <CountdownTicker language={language} />
          </div>
        </div>
      </div>
    </section>
  );
});
