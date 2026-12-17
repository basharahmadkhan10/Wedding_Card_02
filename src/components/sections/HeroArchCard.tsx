import { lazy, memo, Suspense, useEffect, useMemo, useRef } from 'react';
import gsap from 'gsap';
import { Calendar, ChevronDown, MapPin, Sparkles } from 'lucide-react';
import { WALIMA_CONFIG } from '../../config/walima';
import type { Language } from '../../i18n/translations';
import { TRANSLATIONS } from '../../i18n/translations';
import { FallingLeavesOverlay } from '../FallingLeavesOverlay';

const CoupleGlassDome3D = lazy(() =>
  import('../CoupleGlassDome3D').then((m) => ({ default: m.CoupleGlassDome3D })),
);

interface HeroArchCardProps {
  language: Language;
}

/**
 * Matches Wedding-Card HeroArchCard dimensions (`max-w-xl`, double-arch frame,
 * `rounded-t-[200px] sm:rounded-t-[250px]`, Date & Venue pill, and floral candles base)
 * while showcasing our interactive 3D Walima couple inside the white glass dome.
 */
export const HeroArchCard = memo(function HeroArchCard({ language }: HeroArchCardProps) {
  const copy = TRANSLATIONS[language].hero;
  const isUr = language === 'ur';
  const cardRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        cardRef.current,
        { opacity: 0, y: 26, scale: 0.97 },
        { opacity: 1, y: 0, scale: 1, duration: 0.95, ease: 'power3.out', force3D: true },
      );
    }, cardRef);
    return () => ctx.revert();
  }, []);

  const { firstPartner, secondPartner, dateDisplay, venueName } = useMemo(
    () => ({
      firstPartner: isUr ? WALIMA_CONFIG.brideNameUrdu : WALIMA_CONFIG.brideName,
      secondPartner: isUr ? WALIMA_CONFIG.groomNameUrdu : WALIMA_CONFIG.groomName,
      dateDisplay: isUr ? WALIMA_CONFIG.gregorianDateDisplayUr : WALIMA_CONFIG.gregorianDateDisplayEn,
      venueName: isUr ? WALIMA_CONFIG.venueNameUr : WALIMA_CONFIG.venueNameEn,
    }),
    [isUr],
  );

  return (
    <header id="chapter-welcome" className="relative z-20 px-4 pt-14 sm:pt-12 pb-6 overflow-hidden">
      <div className="mx-auto max-w-xl">
        {/* Outer Jamuni Plum Royal Frame with Golden Border */}
        <div
          ref={cardRef}
          className="relative rounded-t-[200px] sm:rounded-t-[250px] rounded-b-[28px] border-2 border-[#d4af6a]/85 bg-[#24122e]/95 p-3 sm:p-4 shadow-[0_24px_60px_-14px_rgba(212,175,106,0.25)]"
        >
          {/* Inner Blush-Cream Arch */}
          <div className="relative overflow-hidden rounded-t-[186px] sm:rounded-t-[236px] rounded-b-[20px] border border-[#d4af6a]/75 bg-cream-arch px-5 sm:px-9 pt-12 sm:pt-14 pb-6 text-center text-[#2d1538]">
            {/* Falling jamuni-plum & rose petals */}
            <FallingLeavesOverlay />

            {/* Subtle inner golden hairline */}
            <div className="pointer-events-none absolute inset-2.5 rounded-t-[178px] sm:rounded-t-[226px] rounded-b-[14px] border border-[#d4af6a]/40" />

            <div className="relative z-30 flex flex-col items-center">
              {/* Bismillah Calligraphy */}
              <p
                dir="rtl"
                lang="ar"
                className="font-arabic text-2xl sm:text-3xl text-[#4b2140] leading-relaxed"
              >
                {copy.bismillah}
              </p>
              <p
                dir={isUr ? 'rtl' : 'ltr'}
                className={`mt-1 max-w-xs text-[11px] text-[#592647]/85 ${
                  isUr ? 'font-urdu text-xs' : 'tracking-wide'
                }`}
              >
                {copy.bismillahTranslation}
              </p>

              {/* Walima Ceremony Pill Badge */}
              <div className="mt-3.5 inline-flex items-center gap-2 rounded-full border border-[#d4af6a]/80 bg-[#2d1538] px-4 py-1 text-[#f7e6c4] shadow-md">
                <Sparkles className="h-3.5 w-3.5 text-[#e8ca8e]" />
                <span
                  dir={isUr ? 'rtl' : 'ltr'}
                  className={`text-[11px] font-semibold ${
                    isUr ? 'font-urdu text-sm leading-none' : 'tracking-[0.2em] uppercase'
                  }`}
                >
                  {copy.walimaBadge}
                </span>
              </div>

              {/* Interactive 3D Couple inside White Crystal Glass Dome over Mauve Rose-Gold Backdrop */}
              <div className="mt-4 w-full">
                <div className="mx-auto max-w-[300px] sm:max-w-[320px] rounded-t-[170px] rounded-b-3xl border-2 border-[#d4af6a]/80 bg-gradient-to-b from-[#d9b2ad]/60 via-[#c28e8d]/42 to-[#e6ccc2]/38 px-2 pt-3 pb-3 shadow-[inset_0_0_38px_rgba(92,42,107,0.16),0_12px_30px_rgba(45,21,56,0.16)]">
                  <Suspense
                    fallback={
                      <div className="mx-auto flex h-[330px] sm:h-[360px] w-[260px] items-center justify-center rounded-t-full border-2 border-[#d4af6a]/75 bg-[#d9b2ad]/35 animate-pulse" />
                    }
                  >
                    <CoupleGlassDome3D hintText={copy.rotate3dHint} />
                  </Suspense>
                </div>
              </div>

              {/* Bride & Groom Editorial Typography (matching Wedding-Card scale) */}
              <div className="mt-4">
                <h1
                  dir={isUr ? 'rtl' : 'ltr'}
                  className={`text-bronze-gradient px-2 ${
                    isUr
                      ? 'font-urdu text-4xl sm:text-5xl font-bold'
                      : 'font-script text-5xl sm:text-6xl leading-tight'
                  }`}
                >
                  {firstPartner}
                </h1>
              </div>

              <div className="my-1 flex items-center gap-3 text-[#592647]">
                <span className="h-[1px] w-7 bg-[#d4af6a]" />
                <span className={isUr ? 'font-urdu text-lg font-semibold' : 'font-editorial italic text-xl font-semibold'}>
                  &amp;
                </span>
                <span className="h-[1px] w-7 bg-[#d4af6a]" />
              </div>

              <div>
                <p
                  dir={isUr ? 'rtl' : 'ltr'}
                  className={`text-bronze-gradient px-2 ${
                    isUr
                      ? 'font-urdu text-4xl sm:text-5xl font-bold'
                      : 'font-script text-5xl sm:text-6xl leading-tight'
                  }`}
                >
                  {secondPartner}
                </p>
              </div>

              {/* Ornamental Gold Divider */}
              <div className="my-4 flex items-center justify-center gap-3" aria-hidden="true">
                <span className="h-[1px] w-14 sm:w-24 bg-gradient-to-r from-transparent to-[#d4af6a]" />
                <span className="h-2.5 w-2.5 rotate-45 border border-[#d4af6a] bg-[#f3e3dc]" />
                <span className="h-[1px] w-14 sm:w-24 bg-gradient-to-l from-transparent to-[#d4af6a]" />
              </div>

              {/* Clean Date & Venue Pill */}
              <div className="inline-flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 rounded-2xl border border-[#d4af6a]/75 bg-[#fcf5f1]/95 px-4 py-2.5 shadow-sm">
                <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#2d1538]">
                  <Calendar className="h-3.5 w-3.5 text-[#7a3b5c]" />
                  <span className={isUr ? 'font-urdu text-sm' : ''}>{dateDisplay}</span>
                </span>
                <span aria-hidden="true" className="hidden sm:inline text-[#d4af6a]">
                  •
                </span>
                <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#2d1538]">
                  <MapPin className="h-3.5 w-3.5 text-[#7a3b5c]" />
                  <span className={isUr ? 'font-urdu text-sm' : ''}>{venueName}</span>
                </span>
              </div>

              <div className="mt-5 flex flex-col items-center gap-1 text-[#592647]/80">
                <span
                  dir={isUr ? 'rtl' : 'ltr'}
                  className={`text-[11px] ${isUr ? 'font-urdu text-xs' : 'tracking-wider uppercase'}`}
                >
                  {copy.scrollHint}
                </span>
                <ChevronDown className="h-4 w-4 animate-bounce text-[#b68d4c]" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
});
