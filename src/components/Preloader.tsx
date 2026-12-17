import { memo, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { WALIMA_CONFIG } from '../config/walima';
import type { Language } from '../i18n/translations';
import { TRANSLATIONS } from '../i18n/translations';

interface PreloaderProps {
  language: Language;
  onComplete: () => void;
}

const PRELOADER_DURATION_MS = 7000;

/**
 * Stage A — Mandatory 7-second dynamic Islamic greeting preloader (no Skip button).
 * Features parting velvet gates, thin rotating geometric medallion, Salam,
 * Rumana & Zakaullah teaser, and an ultra-thin 2px champagne rose-gold progress hairline.
 */
export const Preloader = memo(function Preloader({ language, onComplete }: PreloaderProps) {
  const copy = TRANSLATIONS[language].preloader;
  const isUr = language === 'ur';
  const [greetingIndex, setGreetingIndex] = useState(0);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const leftGateRef = useRef<HTMLDivElement | null>(null);
  const rightGateRef = useRef<HTMLDivElement | null>(null);
  const starRef = useRef<HTMLDivElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const percentRef = useRef<HTMLSpanElement | null>(null);
  const greetingRef = useRef<HTMLParagraphElement | null>(null);
  const coupleTeaserRef = useRef<HTMLDivElement | null>(null);

  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    const ctx = gsap.context(() => {
      const paths = gsap.utils.toArray<SVGGeometryElement>('.walima-star-path');
      paths.forEach((p) => {
        const len = p.getTotalLength ? p.getTotalLength() : 240;
        gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
        gsap.to(p, {
          strokeDashoffset: 0,
          duration: 1.8,
          delay: 0.25,
          ease: 'power2.out',
        });
      });

      gsap.to(starRef.current, {
        rotation: 360,
        duration: 24,
        repeat: -1,
        ease: 'none',
        force3D: true,
      });

      const counter = { val: 0 };
      const tl = gsap.timeline({
        onComplete: () => {
          gsap.to(containerRef.current, {
            opacity: 0,
            duration: 0.55,
            ease: 'power2.inOut',
            force3D: true,
            onComplete: () => onCompleteRef.current(),
          });
        },
      });

      // Parting obsidian-crimson velvet gates
      tl.to(
        leftGateRef.current,
        { xPercent: -100, duration: 1.25, ease: 'power3.inOut', force3D: true },
        0.08,
      )
        .to(
          rightGateRef.current,
          { xPercent: 100, duration: 1.25, ease: 'power3.inOut', force3D: true },
          0.08,
        )
        .fromTo(
          '.walima-preloader-item',
          { y: 14, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.75,
            stagger: 0.16,
            ease: 'power3.out',
            force3D: true,
          },
          0.25,
        )
        .to(
          progressBarRef.current,
          { scaleX: 1, duration: (PRELOADER_DURATION_MS - 650) / 1000, ease: 'none', force3D: true },
          0.15,
        )
        .to(
          counter,
          {
            val: 100,
            duration: (PRELOADER_DURATION_MS - 650) / 1000,
            ease: 'none',
            onUpdate: () => {
              if (percentRef.current) {
                percentRef.current.textContent = `${Math.round(counter.val)}%`;
              }
            },
          },
          0.15,
        )
        .call(() => setGreetingIndex(1), undefined, 1.85)
        .call(() => setGreetingIndex(2), undefined, 3.6)
        .call(() => setGreetingIndex(3), undefined, 5.25)
        .fromTo(
          coupleTeaserRef.current,
          { y: 10, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.85, ease: 'power3.out', force3D: true },
          3.4,
        );
    }, containerRef);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (!greetingRef.current) return;
    gsap.fromTo(
      greetingRef.current,
      { y: 8, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.45, ease: 'power2.out', force3D: true },
    );
  }, [greetingIndex, language]);

  const firstPartner = isUr ? WALIMA_CONFIG.brideNameUrdu : WALIMA_CONFIG.brideName;
  const secondPartner = isUr ? WALIMA_CONFIG.groomNameUrdu : WALIMA_CONFIG.groomName;

  return (
    <div
      ref={containerRef}
      role="status"
      aria-live="polite"
      aria-label="Loading Walima invitation"
      className="fixed inset-0 z-40 flex flex-col items-center justify-center px-6 text-center bg-onyx-luxury overflow-hidden"
    >
      {/* Parting Imperial Plum Velvet Gates with Golden Borders */}
      <div
        ref={leftGateRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-y-0 left-0 z-40 w-1/2 border-r border-[#d4af6a]/45 bg-[#120718] will-change-transform"
      />
      <div
        ref={rightGateRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-y-0 right-0 z-40 w-1/2 border-l border-[#d4af6a]/45 bg-[#120718] will-change-transform"
      />

      {/* Subtle damask layer */}
      <div className="pointer-events-none absolute inset-0 bg-velvet-embroidery opacity-25" />

      <div className="relative z-20 flex w-full max-w-lg flex-col items-center px-2">
        {/* Thin Rotating Islamic Geometric Star Medallion */}
        <div ref={starRef} className="mb-5 will-change-transform">
          <svg width="82" height="82" viewBox="0 0 100 100" fill="none" aria-hidden="true">
            <defs>
              <linearGradient id="walimaPreloadGold" x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#f7e6c4" />
                <stop offset="50%" stopColor="#d4af6a" />
                <stop offset="100%" stopColor="#9d7838" />
              </linearGradient>
            </defs>
            <rect
              x="21"
              y="21"
              width="58"
              height="58"
              rx="3"
              stroke="url(#walimaPreloadGold)"
              strokeWidth="1.4"
              className="walima-star-path"
            />
            <rect
              x="21"
              y="21"
              width="58"
              height="58"
              rx="3"
              transform="rotate(45 50 50)"
              stroke="url(#walimaPreloadGold)"
              strokeWidth="1.4"
              className="walima-star-path"
            />
            <circle
              cx="50"
              cy="50"
              r="22"
              stroke="url(#walimaPreloadGold)"
              strokeWidth="1.0"
              strokeDasharray="3 3"
            />
            <circle cx="50" cy="50" r="11" stroke="url(#walimaPreloadGold)" strokeWidth="1.3" />
          </svg>
        </div>

        {/* Arabic Salam */}
        <p
          dir="rtl"
          lang="ar"
          className="walima-preloader-item font-arabic text-2xl sm:text-3xl leading-[2.0] text-[#fae0d4] drop-shadow-[0_2px_12px_rgba(216,159,138,0.22)]"
        >
          {copy.salamArabic}
        </p>

        {/* Cycling Bilingual Greeting */}
        <div className="walima-preloader-item mt-2 min-h-[2.8rem] flex items-center justify-center">
          <p
            ref={greetingRef}
            dir={isUr ? 'rtl' : 'ltr'}
            className={
              isUr
                ? 'font-urdu text-base sm:text-lg text-[#f6e8da]/90'
                : 'font-editorial text-lg sm:text-xl italic tracking-wide text-[#f6e8da]/90'
            }
          >
            {copy.greetings[greetingIndex % copy.greetings.length]}
          </p>
        </div>

        {/* Rumana & Zakaullah Teaser (ample horizontal padding + line-height so script flourishes never clip) */}
        <div ref={coupleTeaserRef} style={{ opacity: 0 }} className="mt-2 w-full overflow-visible px-2">
          <div
            dir={isUr ? 'rtl' : 'ltr'}
            className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1"
          >
            <span
              className={`text-rosegold-gradient leading-[1.35] ${
                isUr ? 'font-urdu text-2xl sm:text-3xl font-bold' : 'font-script text-4xl sm:text-5xl'
              }`}
            >
              {firstPartner}
            </span>
            <span className="font-editorial italic text-lg sm:text-xl text-[#d4af6a]">&amp;</span>
            <span
              className={`text-rosegold-gradient leading-[1.35] ${
                isUr ? 'font-urdu text-2xl sm:text-3xl font-bold' : 'font-script text-4xl sm:text-5xl'
              }`}
            >
              {secondPartner}
            </span>
          </div>
        </div>

        {/* Ultra-Thin Antique Gold Hairline Progress Bar */}
        <div className="walima-preloader-item mt-6 w-52 sm:w-60">
          <div className="h-[2px] w-full overflow-hidden rounded-full bg-[#d4af6a]/25">
            <div
              ref={progressBarRef}
              style={{ transform: 'scaleX(0)', transformOrigin: 'left center' }}
              className="h-full w-full bg-gradient-to-r from-[#b68d4c] via-[#f7e6c4] to-[#ecd0c6] will-change-transform"
            />
          </div>
          <p className="mt-2 text-center text-[11px] font-medium tracking-[0.22em] text-[#e8ca8e] tabular-nums">
            <span ref={percentRef}>0%</span>
          </p>
        </div>

        <p
          dir={isUr ? 'rtl' : 'ltr'}
          className={`walima-preloader-item mt-3 text-[11px] tracking-[0.18em] text-[#d89f8a]/75 ${
            isUr ? 'font-urdu text-sm tracking-normal' : 'uppercase'
          }`}
        >
          {copy.subline}
        </p>
      </div>
    </div>
  );
});
