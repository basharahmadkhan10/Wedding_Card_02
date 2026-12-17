import { memo, useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import confetti from 'canvas-confetti';
import { ArrowRight } from 'lucide-react';
import { WALIMA_CONFIG } from '../config/walima';
import type { Language } from '../i18n/translations';
import { TRANSLATIONS } from '../i18n/translations';

interface EnvelopeStageProps {
  language: Language;
  onStartAudio: () => Promise<void>;
  onComplete: () => void;
}

const POPPER_SHARDS = Array.from({ length: 24 }, (_, idx) => {
  const angle = -Math.PI * 0.92 + (idx / 23) * Math.PI * 0.84;
  const dist = 120 + (idx % 4) * 42;
  const colors = ['#d4af6a', '#f7e6c4', '#d9b2ad', '#4e2961', '#fcf5f1'];
  return {
    id: idx,
    dx: Math.cos(angle) * dist,
    dy: Math.sin(angle) * dist - 40,
    rot: (idx % 2 === 0 ? 1 : -1) * (140 + (idx % 5) * 45),
    color: colors[idx % colors.length],
    isRibbon: idx % 3 !== 0,
  };
});

/**
 * Stage B — Airborne Floating Royal Velvet Envelope with zero-glitch GSAP unsealing
 * and pop-up celebration card reveal (modeled on the Wedding-Card celebration sequence).
 */
export const EnvelopeStage = memo(function EnvelopeStage({ language, onStartAudio, onComplete }: EnvelopeStageProps) {
  const copy = TRANSLATIONS[language].envelope;
  const isUr = language === 'ur';
  const [isOpening, setIsOpening] = useState(false);

  const stageRef = useRef<HTMLElement | null>(null);
  const floatWrapperRef = useRef<HTMLDivElement | null>(null);
  const envelopePocketGroupRef = useRef<HTMLDivElement | null>(null);
  const floorShadowRef = useRef<HTMLDivElement | null>(null);
  const flapRef = useRef<HTMLDivElement | null>(null);
  const innerCardRef = useRef<HTMLDivElement | null>(null);
  const sealRef = useRef<HTMLButtonElement | null>(null);
  const videoBarRef = useRef<HTMLDivElement | null>(null);
  const videoProgressWrapRef = useRef<HTMLDivElement | null>(null);
  const popperFlashRef = useRef<HTMLDivElement | null>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);

  const firePartyPoppers = useCallback(() => {
    const colors = ['#d4af6a', '#f7e6c4', '#d9b2ad', '#4e2961', '#fcf5f1'];
    // Animate GSAP party-popper ribbons & golden sparkles radially out of the envelope
    gsap.fromTo(
      '.walima-popper-shard',
      { x: 0, y: 0, scale: 0.2, rotation: 0, opacity: 1 },
      {
        x: (i: number) => POPPER_SHARDS[i]?.dx ?? 0,
        y: (i: number) => POPPER_SHARDS[i]?.dy ?? -120,
        rotation: (i: number) => POPPER_SHARDS[i]?.rot ?? 180,
        scale: 1.15,
        opacity: 0,
        duration: 1.15,
        stagger: 0.012,
        ease: 'power3.out',
        force3D: true,
      },
    );

    try {
      // Center upward popper burst directly out of the unsealing envelope
      void confetti({
        particleCount: 65,
        angle: 90,
        spread: 92,
        startVelocity: 46,
        gravity: 0.82,
        origin: { x: 0.5, y: 0.48 },
        colors,
        ticks: 240,
        zIndex: 999,
      });
      // Twin left & right party popper cannons firing diagonally upward
      void confetti({
        particleCount: 42,
        angle: 56,
        spread: 54,
        startVelocity: 48,
        gravity: 0.8,
        origin: { x: 0.16, y: 0.54 },
        colors,
        ticks: 240,
        zIndex: 999,
      });
      void confetti({
        particleCount: 42,
        angle: 124,
        spread: 54,
        startVelocity: 48,
        gravity: 0.8,
        origin: { x: 0.84, y: 0.54 },
        colors,
        ticks: 240,
        zIndex: 999,
      });
    } catch {
      // Non-critical visual enhancement
    }
  }, []);

  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Paper starts tucked neatly inside the envelope pocket behind the front fold
      gsap.set(innerCardRef.current, {
        opacity: 0,
        y: 28,
        scale: 0.78,
        rotation: -2,
        zIndex: 15,
      });
      gsap.set('.env-card-seq', { opacity: 0, y: 14 });

      gsap.fromTo(
        stageRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.7, ease: 'power2.out' },
      );

      // Smooth airborne envelope floating motion
      gsap.to(floatWrapperRef.current, {
        y: -14,
        rotation: 1.2,
        duration: 2.3,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
        force3D: true,
      });

      gsap.to(floorShadowRef.current, {
        scaleX: 0.84,
        opacity: 0.28,
        duration: 2.3,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
        force3D: true,
      });

      gsap.to(sealRef.current, {
        scale: 1.06,
        duration: 1.25,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
        force3D: true,
      });
    }, stageRef);

    return () => {
      tlRef.current?.kill();
      ctx.revert();
    };
  }, []);

  const handleSkipToCard = useCallback(() => {
    tlRef.current?.kill();
    onCompleteRef.current();
  }, []);

  const triggerOpenSequence = useCallback(() => {
    if (isOpening) return;
    setIsOpening(true);
    void onStartAudio();

    gsap.killTweensOf([floatWrapperRef.current, floorShadowRef.current, sealRef.current]);

    const tl = gsap.timeline({
      onComplete: () => {
        onCompleteRef.current();
      },
    });
    tlRef.current = tl;

    // 0.0s - 0.65s: Settle airborne envelope & pop wax seal
    tl.to(
      floatWrapperRef.current,
      { y: 0, rotation: 0, duration: 0.45, ease: 'power2.out', force3D: true },
      0,
    )
      .to(floorShadowRef.current, { opacity: 0, duration: 0.4 }, 0)
      .to(
        sealRef.current,
        { scale: 1.24, rotation: 20, duration: 0.24, ease: 'power2.out', force3D: true },
        0.08,
      )
      .to(
        sealRef.current,
        { scale: 0, opacity: 0, rotation: 95, duration: 0.34, ease: 'back.in(1.6)', force3D: true },
        0.3,
      )
      // Golden party popper flash + twin confetti cannons right as envelope opens!
      .fromTo(
        popperFlashRef.current,
        { scale: 0.35, opacity: 0.95 },
        { scale: 2.35, opacity: 0, duration: 0.65, ease: 'power2.out', force3D: true },
        0.34,
      )
      .call(firePartyPoppers, undefined, 0.38)

      // 0.55s - 1.55s: Smoothly open top flap (clean cream lining inside, zero text)
      .to(
        flapRef.current,
        { rotationX: -172, duration: 1.0, ease: 'power2.inOut', force3D: true },
        0.55,
      )
      .set(flapRef.current, { zIndex: 5 }, 1.1)

      // 1.38s - 2.38s: Cream arch card rises cleanly from inside behind the front fold (zIndex 15)
      .to(
        innerCardRef.current,
        {
          opacity: 1,
          y: -170,
          scale: 0.86,
          rotation: -3,
          duration: 1.0,
          ease: 'power2.out',
          force3D: true,
        },
        1.38,
      )

      // 2.38s - 3.45s: Card flies forward to front while envelope recedes + celebratory second popper shower
      .set(innerCardRef.current, { zIndex: 45 }, 2.38)
      .to(
        envelopePocketGroupRef.current,
        {
          y: 115,
          scale: 0.82,
          opacity: 0,
          duration: 0.95,
          ease: 'power2.inOut',
          force3D: true,
        },
        2.38,
      )
      .to(
        innerCardRef.current,
        {
          y: -18,
          scale: 1.02,
          rotation: 0,
          duration: 1.05,
          ease: 'power3.out',
          force3D: true,
        },
        2.38,
      )
      .call(
        () => {
          try {
            void confetti({
              particleCount: 44,
              angle: 62,
              spread: 64,
              startVelocity: 36,
              origin: { x: 0.2, y: 0.62 },
              colors: ['#d4af6a', '#4e2961', '#d9b2ad', '#fcf5f1', '#f7e6c4'],
              zIndex: 999,
            });
            void confetti({
              particleCount: 44,
              angle: 118,
              spread: 64,
              startVelocity: 36,
              origin: { x: 0.8, y: 0.62 },
              colors: ['#d4af6a', '#4e2961', '#d9b2ad', '#fcf5f1', '#f7e6c4'],
              zIndex: 999,
            });
          } catch {
            // Non-critical
          }
        },
        undefined,
        2.6,
      )

      // 3.15s - 6.6s: Celebration card pop-up reveals (Bismillah -> Headline -> Couple -> Names -> Candles)
      .to(
        '.env-card-seq',
        {
          y: 0,
          opacity: 1,
          duration: 0.7,
          stagger: 0.42,
          ease: 'power3.out',
          force3D: true,
        },
        3.15,
      )
      .to(
        '.walima-candle-flame',
        {
          scaleY: 1.15,
          opacity: 0.85,
          duration: 0.5,
          repeat: 6,
          yoyo: true,
          transformOrigin: 'bottom center',
        },
        3.4,
      )
      .to(videoProgressWrapRef.current, { opacity: 1, duration: 0.35 }, 3.1)
      .to(
        videoBarRef.current,
        { scaleX: 1, duration: 3.9, ease: 'none', force3D: true },
        3.1,
      )
      .to(
        stageRef.current,
        { opacity: 0, duration: 0.55, ease: 'power2.inOut', force3D: true },
        7.0,
      );
  }, [firePartyPoppers, isOpening, onStartAudio]);

  const firstPartner = isUr ? WALIMA_CONFIG.brideNameUrdu : WALIMA_CONFIG.brideName;
  const secondPartner = isUr ? WALIMA_CONFIG.groomNameUrdu : WALIMA_CONFIG.groomName;
  const dateDisplay = isUr ? WALIMA_CONFIG.gregorianDateDisplayUr : WALIMA_CONFIG.gregorianDateDisplayEn;
  const timeDisplay = isUr ? WALIMA_CONFIG.ceremonyTimeUr : WALIMA_CONFIG.ceremonyTimeEn;

  return (
    <section
      ref={stageRef}
      aria-label="Walima Invitation Envelope"
      className="relative z-30 flex min-h-[100dvh] w-full flex-col items-center justify-center px-4 py-10 overflow-hidden"
    >
      <div className="relative z-20 w-full max-w-[420px]">
        <div
          ref={floatWrapperRef}
          onClick={!isOpening ? triggerOpenSequence : undefined}
          className={`relative mx-auto w-full will-change-transform ${
            !isOpening ? 'cursor-pointer' : ''
          }`}
        >
          {/* Emerging Arch Cream Celebration Card (starts inside behind pocket, rises & flies to front) */}
          <div
            ref={innerCardRef}
            style={{ zIndex: 15, opacity: 0 }}
            className="bg-cream-arch absolute inset-x-2 sm:inset-x-3 -top-12 rounded-t-[135px] rounded-b-2xl border-2 border-[#d4af6a] px-5 py-6 text-center text-[#2d1538] shadow-[0_28px_70px_rgba(0,0,0,0.78)] will-change-transform"
          >
            <div className="env-card-seq">
              <p dir="rtl" lang="ar" className="font-arabic text-2xl sm:text-[26px] text-[#592647]">
                بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِیْمِ
              </p>
            </div>

            <div className="env-card-seq mt-2.5">
              <span
                dir={isUr ? 'rtl' : 'ltr'}
                className={`inline-block rounded-full border border-[#d4af6a]/70 bg-[#2d1538] px-4 py-1 text-[#f7e6c4] ${
                  isUr
                    ? 'font-urdu text-xs sm:text-sm'
                    : 'text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.2em]'
                }`}
              >
                {copy.invitedWithFamily}
              </span>
            </div>

            {/* Couple Portrait inside Golden-Bordered Mauve Rose-Gold Arch Frame */}
            <div className="env-card-seq mt-3 flex justify-center">
              <div className="h-32 w-28 overflow-hidden rounded-t-full border-2 border-[#d4af6a]/85 bg-gradient-to-b from-[#d9b2ad]/55 to-[#f3e3dc]">
                <picture>
                  <source srcSet={WALIMA_CONFIG.coupleImageWebp} type="image/webp" />
                  <img
                    src={WALIMA_CONFIG.coupleImageJpg}
                    alt={`${firstPartner} & ${secondPartner}`}
                    className="h-full w-full object-cover object-top mix-blend-multiply"
                  />
                </picture>
              </div>
            </div>

            <div className="env-card-seq mt-2">
              <div
                dir={isUr ? 'rtl' : 'ltr'}
                className="flex flex-wrap items-center justify-center gap-x-2"
              >
                <span
                  className={`text-bronze-gradient leading-snug ${
                    isUr ? 'font-urdu text-2xl sm:text-3xl font-bold' : 'font-script text-3xl sm:text-4xl'
                  }`}
                >
                  {firstPartner}
                </span>
                <span className="font-editorial italic text-base sm:text-lg text-[#6d3558]">
                  &amp;
                </span>
                <span
                  className={`text-bronze-gradient leading-snug ${
                    isUr ? 'font-urdu text-2xl sm:text-3xl font-bold' : 'font-script text-3xl sm:text-4xl'
                  }`}
                >
                  {secondPartner}
                </span>
              </div>
              <p
                dir={isUr ? 'rtl' : 'ltr'}
                className={`mt-1 text-xs font-semibold text-[#592647] ${isUr ? 'font-urdu text-sm' : ''}`}
              >
                {dateDisplay} · {timeDisplay}
              </p>
            </div>

            {/* Celebratory Candles & Plum-Gold Floral Base */}
            <div className="env-card-seq mt-3">
              <svg
                viewBox="0 0 420 76"
                fill="none"
                aria-hidden="true"
                className="mx-auto w-full max-w-[235px]"
              >
                <defs>
                  <radialGradient id="walimaFlameGlow" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#fcf5f1" stopOpacity="0.95" />
                    <stop offset="55%" stopColor="#e8ca8e" stopOpacity="0.45" />
                    <stop offset="100%" stopColor="#d4af6a" stopOpacity="0" />
                  </radialGradient>
                </defs>
                {[
                  { x: 46, y: 30, h: 36 },
                  { x: 70, y: 40, h: 26 },
                  { x: 344, y: 38, h: 28 },
                  { x: 368, y: 28, h: 38 },
                ].map((c, idx) => (
                  <g key={idx}>
                    <circle cx={c.x + 7} cy={c.y - 7} r="12" fill="url(#walimaFlameGlow)" className="walima-candle-flame" />
                    <path
                      d={`M${c.x + 7} ${c.y - 13} C${c.x + 11} ${c.y - 8}, ${c.x + 10} ${c.y - 3}, ${c.x + 7} ${c.y - 3} C${c.x + 4} ${c.y - 3}, ${c.x + 3} ${c.y - 8}, ${c.x + 7} ${c.y - 13}Z`}
                      fill="#f7d9b0"
                      className="walima-candle-flame"
                    />
                    <rect x={c.x} y={c.y} width="14" height={c.h} rx="3" fill="#f3e3dc" stroke="#d4af6a" strokeWidth="0.9" />
                  </g>
                ))}
                <path d="M90 66 C130 50, 175 52, 210 60 C245 52, 290 50, 330 66" stroke="#b68d4c" strokeWidth="1.2" strokeOpacity="0.65" />
                {[138, 176, 210, 244, 282].map((fx, i) => (
                  <g key={fx} transform={`translate(${fx} ${i === 2 ? 54 : 58})`}>
                    <circle r={i === 2 ? 10 : 7.5} fill="#4e2961" stroke="#d4af6a" strokeWidth="1.1" />
                    <circle r={i === 2 ? 4 : 3} fill="#fcf5f1" />
                  </g>
                ))}
              </svg>
            </div>
          </div>

          {/* Luminous Champagne Rose-Gold Silk Envelope with Golden Borders */}
          <div
            ref={envelopePocketGroupRef}
            className="relative w-full aspect-[4/3] sm:aspect-[16/11] rounded-2xl border-2 border-[#e8ca8e]/90 bg-gradient-to-b from-[#e4b8ab] via-[#d29a8a] to-[#b57a6b] shadow-[0_28px_65px_-12px_rgba(0,0,0,0.72),0_0_40px_rgba(217,178,173,0.22)] will-change-transform"
            style={{ perspective: '1200px' }}
          >
            {/* Soft blush-cream satin inner lining revealed once top flap opens */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 z-10 h-1/2 rounded-t-2xl bg-gradient-to-b from-[#f3e3dc] to-[#fcf5f1]"
              style={{ clipPath: 'polygon(0 0, 100% 0, 50% 95%)' }}
            />

            {/* Rose-Gold Envelope Pocket Folds & Right-Side-Up Couple Typography */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-20 overflow-hidden rounded-2xl"
            >
              <div
                className="absolute inset-0 bg-gradient-to-br from-[#e7bfb2] via-[#d59d8d] to-[#bc8171]"
                style={{ clipPath: 'polygon(0 0, 50% 52%, 0 100%)' }}
              />
              <div
                className="absolute inset-0 bg-gradient-to-bl from-[#e7bfb2] via-[#d59d8d] to-[#bc8171]"
                style={{ clipPath: 'polygon(100% 0, 50% 52%, 100% 100%)' }}
              />
              <div
                className="absolute inset-0 border-t border-[#f7e6c4]/65 bg-gradient-to-t from-[#c98e7d] via-[#e2b4a6] to-[#f0d2c7]"
                style={{ clipPath: 'polygon(0 100%, 50% 42%, 100% 100%)' }}
              />

              {/* Subtle golden pocket seam hairline */}
              <svg viewBox="0 0 372 256" className="absolute inset-0 h-full w-full" preserveAspectRatio="none">
                <polyline
                  points="0,256 186,108 372,256"
                  fill="none"
                  stroke="rgba(232, 202, 142, 0.75)"
                  strokeWidth="1.4"
                />
              </svg>

              {/* Subtle bottom plum & gold floral corners */}
              <svg viewBox="0 0 100 100" className="absolute bottom-1 left-1 h-12 w-12 opacity-75">
                <path d="M8 92 C24 72, 42 58, 66 54" stroke="#6d3729" strokeWidth="1.8" fill="none" />
                <circle cx="26" cy="78" r="6" fill="#fcf5f1" stroke="#d4af6a" strokeWidth="1.3" />
                <circle cx="48" cy="64" r="4.5" fill="#4e2961" />
              </svg>
              <svg viewBox="0 0 100 100" className="absolute bottom-1 right-1 h-12 w-12 -scale-x-100 opacity-75">
                <path d="M8 92 C24 72, 42 58, 66 54" stroke="#6d3729" strokeWidth="1.8" fill="none" />
                <circle cx="26" cy="78" r="6" fill="#fcf5f1" stroke="#d4af6a" strokeWidth="1.3" />
                <circle cx="48" cy="64" r="4.5" fill="#4e2961" />
              </svg>

              {/* Right-side-up Walima invitation copy on rose-gold pocket */}
              <div className="absolute inset-x-3 bottom-3 sm:bottom-4 text-center">
                <p
                  dir={isUr ? 'rtl' : 'ltr'}
                  className={`font-semibold text-[#3d1a38] ${
                    isUr
                      ? 'font-urdu text-xs sm:text-sm'
                      : 'text-[10px] sm:text-xs uppercase tracking-[0.18em]'
                  }`}
                >
                  {copy.invitedWithFamily}
                </p>
                <div
                  dir={isUr ? 'rtl' : 'ltr'}
                  className="mt-0.5 flex items-center justify-center gap-1.5"
                >
                  <span
                    className={`text-[#2d1229] leading-snug ${
                      isUr ? 'font-urdu text-lg sm:text-xl font-bold' : 'font-script text-[27px] sm:text-[33px]'
                    }`}
                  >
                    {firstPartner}
                  </span>
                  <span className="font-editorial italic text-sm sm:text-base text-[#592647]">
                    &amp;
                  </span>
                  <span
                    className={`text-[#2d1229] leading-snug ${
                      isUr ? 'font-urdu text-lg sm:text-xl font-bold' : 'font-script text-[27px] sm:text-[33px]'
                    }`}
                  >
                    {secondPartner}
                  </span>
                </div>
                <p
                  dir={isUr ? 'rtl' : 'ltr'}
                  className={`text-[10px] font-semibold text-[#4e2144]/90 ${
                    isUr ? 'font-urdu text-xs' : 'uppercase tracking-[0.22em]'
                  }`}
                >
                  {copy.walimaInvitation}
                </p>
              </div>
            </div>

            {/* Clean Blank Rose-Gold Top Flap (zero text inside flap so nothing ever flips upside-down) */}
            <div
              ref={flapRef}
              aria-hidden="true"
              style={{
                transformOrigin: 'top center',
                clipPath: 'polygon(0 0, 100% 0, 50% 56%)',
                zIndex: 30,
                backfaceVisibility: 'hidden',
                WebkitBackfaceVisibility: 'hidden',
              }}
              className="pointer-events-none absolute inset-0 rounded-t-2xl border-b-2 border-[#e8ca8e]/85 bg-gradient-to-b from-[#f3d8ce] via-[#dfb1a1] to-[#c98f7e] will-change-transform"
            />

            {/* Golden Party Popper Flash Halo & Radial Ribbon Shards */}
            <div
              ref={popperFlashRef}
              aria-hidden="true"
              style={{ opacity: 0 }}
              className="pointer-events-none absolute left-1/2 top-1/2 z-45 h-32 w-32 -translate-x-1/2 -translate-y-1/2 rounded-full bg-radial from-[#f7e6c4]/90 via-[#d4af6a]/45 to-transparent blur-sm will-change-transform"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-1/2 z-50 -translate-x-1/2 -translate-y-1/2"
            >
              {POPPER_SHARDS.map((shard) => (
                <span
                  key={shard.id}
                  style={{ backgroundColor: shard.color, opacity: 0 }}
                  className={`walima-popper-shard absolute left-0 top-0 block will-change-transform ${
                    shard.isRibbon ? 'h-3.5 w-1.5 rounded-xs' : 'h-2.5 w-2.5 rounded-full'
                  }`}
                />
              ))}
            </div>

            {/* Interactive Deep Plum & Antique Gold Wax Seal */}
            <div className="absolute inset-0 z-40 flex items-center justify-center -translate-y-2">
              <button
                ref={sealRef}
                type="button"
                disabled={isOpening}
                onClick={(e) => {
                  e.stopPropagation();
                  triggerOpenSequence();
                }}
                aria-label={copy.openSealBtn}
                className="group relative flex h-20 w-20 sm:h-22 sm:w-22 items-center justify-center rounded-full bg-gradient-to-br from-[#f7e6c4] via-[#d4af6a] to-[#8f6c34] p-1 shadow-[0_12px_28px_rgba(21,10,26,0.55)] ring-3 ring-[#fcf5f1]/80 cursor-pointer will-change-transform"
              >
                <span className="flex h-full w-full flex-col items-center justify-center rounded-full border border-[#f7e6c4]/70 bg-[#2d1538] text-[#fcf5f1]">
                  <span className="font-editorial text-base sm:text-lg tracking-wider font-semibold text-[#f7e6c4]">
                    {WALIMA_CONFIG.monogramLeft} &amp; {WALIMA_CONFIG.monogramRight}
                  </span>
                  <span className="text-[8px] tracking-[0.18em] uppercase text-[#e8ca8e] mt-0.5">
                    {isUr ? 'کھولیں' : 'Tap Seal'}
                  </span>
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Airborne Floor Shadow */}
        <div
          ref={floorShadowRef}
          aria-hidden="true"
          className="mx-auto mt-6 h-4 w-3/4 rounded-full bg-black/75 blur-md opacity-60 will-change-transform"
        />

        {!isOpening && (
          <p
            dir={isUr ? 'rtl' : 'ltr'}
            className={`mt-4 text-center text-xs text-[#e8ca8e]/90 ${
              isUr ? 'font-urdu text-sm' : ''
            }`}
          >
            {copy.tapSealHint}
          </p>
        )}
      </div>

      {/* Reveal Celebration Progress Bar & Enter Card Action */}
      <div
        ref={videoProgressWrapRef}
        style={{ opacity: 0 }}
        className={`fixed bottom-5 inset-x-0 z-50 mx-auto max-w-xs px-4 text-center ${
          isOpening ? 'pointer-events-auto' : 'pointer-events-none'
        }`}
      >
        <div className="mb-2 h-[2px] w-full overflow-hidden rounded-full bg-[#d4af6a]/25">
          <div
            ref={videoBarRef}
            style={{ transform: 'scaleX(0)', transformOrigin: 'left center' }}
            className="h-full w-full bg-gradient-to-r from-[#b68d4c] via-[#f7e6c4] to-[#ecd0c6]"
          />
        </div>
        <button
          type="button"
          onClick={handleSkipToCard}
          className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.2em] text-[#f7e6c4] hover:text-[#fcf5f1] cursor-pointer"
        >
          <span className={isUr ? 'font-urdu text-sm tracking-normal' : ''}>
            {isUr ? 'مکمل دعوت نامہ' : 'Enter Card'}
          </span>
          <ArrowRight className="h-3 w-3" />
        </button>
      </div>
    </section>
  );
});
