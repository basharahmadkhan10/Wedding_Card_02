import { memo, useCallback, useMemo } from 'react';
import { CalendarPlus, Clock, MapPin, Shirt, Sparkles, Utensils } from 'lucide-react';
import { WALIMA_CONFIG } from '../../config/walima';
import type { Language } from '../../i18n/translations';
import { TRANSLATIONS } from '../../i18n/translations';

interface EventsSectionProps {
  language: Language;
}

function buildCompactTimestamp(isoDate: string, time24: string): string {
  return `${isoDate.replace(/-/g, '')}T${time24.replace(/:/g, '')}00`;
}

/**
 * Matches Wedding-Card EventsSection (`max-w-3xl`, R & Z gold heart crest,
 * 2x2 grid for Date / Time / Dinner / Attire, quick action pills, and floral candles).
 */
export const EventsSection = memo(function EventsSection({ language }: EventsSectionProps) {
  const copy = TRANSLATIONS[language].events;
  const calCopy = TRANSLATIONS[language].calendar;
  const isUr = language === 'ur';

  const googleCalUrl = useMemo(() => {
    const startLocal = buildCompactTimestamp(WALIMA_CONFIG.isoDate, WALIMA_CONFIG.startTime24);
    const endLocal = buildCompactTimestamp(WALIMA_CONFIG.isoDate, WALIMA_CONFIG.endTime24);
    const location = `${WALIMA_CONFIG.venueNameEn}, ${WALIMA_CONFIG.venueAddressEn}`;
    const details = `${WALIMA_CONFIG.hostSignOffEn}. ${WALIMA_CONFIG.ceremonyTimeEn} | ${WALIMA_CONFIG.dinnerTimeEn}.`;

    const params = new URLSearchParams({
      action: 'TEMPLATE',
      text: `Walima Ceremony - ${WALIMA_CONFIG.brideName} & ${WALIMA_CONFIG.groomName}`,
      dates: `${startLocal}/${endLocal}`,
      ctz: WALIMA_CONFIG.timezone,
      location,
      details,
    });

    return `https://calendar.google.com/calendar/render?${params.toString()}`;
  }, []);

  const handleDownloadIcs = useCallback(() => {
    const startLocal = buildCompactTimestamp(WALIMA_CONFIG.isoDate, WALIMA_CONFIG.startTime24);
    const endLocal = buildCompactTimestamp(WALIMA_CONFIG.isoDate, WALIMA_CONFIG.endTime24);
    const uid = `walima-${WALIMA_CONFIG.isoDate}-RZ@walima.invite`;
    const location = `${WALIMA_CONFIG.venueNameEn}, ${WALIMA_CONFIG.venueAddressEn}`;
    const description = `${WALIMA_CONFIG.hostSignOffEn}\\n${WALIMA_CONFIG.ceremonyTimeEn}\\n${WALIMA_CONFIG.dinnerTimeEn}`;

    const icsContent = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Walima Invitation//Royal Ceremony//EN',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
      'BEGIN:VEVENT',
      `UID:${uid}`,
      `DTSTAMP:${startLocal}`,
      `DTSTART;TZID=${WALIMA_CONFIG.timezone}:${startLocal}`,
      `DTEND;TZID=${WALIMA_CONFIG.timezone}:${endLocal}`,
      `SUMMARY:Walima Ceremony - ${WALIMA_CONFIG.brideName} & ${WALIMA_CONFIG.groomName}`,
      `LOCATION:${location.replace(/,/g, '\\,')}`,
      `DESCRIPTION:${description.replace(/,/g, '\\,')}`,
      'STATUS:CONFIRMED',
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');

    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `Walima-Ceremony-${WALIMA_CONFIG.brideName}-${WALIMA_CONFIG.groomName}.ics`;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    window.setTimeout(() => URL.revokeObjectURL(url), 1500);
  }, []);

  const cells = [
    {
      icon: Sparkles,
      label: copy.gregorianLabel,
      value: isUr ? WALIMA_CONFIG.gregorianDateDisplayUr : WALIMA_CONFIG.gregorianDateDisplayEn,
    },
    {
      icon: Clock,
      label: copy.timeLabel,
      value: isUr ? WALIMA_CONFIG.ceremonyTimeUr : WALIMA_CONFIG.ceremonyTimeEn,
    },
    {
      icon: Utensils,
      label: copy.dinnerLabel,
      value: isUr ? WALIMA_CONFIG.dinnerTimeUr : WALIMA_CONFIG.dinnerTimeEn,
    },
    {
      icon: Shirt,
      label: copy.dressCodeLabel,
      value: isUr ? WALIMA_CONFIG.dressCodeUr : WALIMA_CONFIG.dressCodeEn,
    },
  ];

  return (
    <section id="walima-program" className="relative z-20 px-4 py-8 sm:py-10">
      <div className="mx-auto max-w-3xl">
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

        <article className="bg-velvet-card rounded-3xl border-2 border-[#d4af6a]/70 p-6 sm:p-10 text-center text-[#fcf5f1]">
          <p
            dir={isUr ? 'rtl' : 'ltr'}
            className={`text-xs uppercase tracking-[0.22em] text-[#e8ca8e] font-semibold ${
              isUr ? 'font-urdu text-sm tracking-normal' : ''
            }`}
          >
            {copy.ceremonySubtitle}
          </p>

          <h3
            dir={isUr ? 'rtl' : 'ltr'}
            className={`mt-2 text-rosegold-gradient ${
              isUr ? 'font-urdu text-3xl sm:text-4xl font-bold' : 'font-editorial text-3xl sm:text-4xl font-semibold'
            }`}
          >
            {copy.ceremonyTitle}
          </h3>

          {/* R & Z Heart Gold Crest */}
          <div className="my-4 inline-flex items-center justify-center" aria-hidden="true">
            <svg width="104" height="84" viewBox="0 0 112 96" fill="none">
              <defs>
                <linearGradient id="walimaHeartGrad" x1="0" y1="0" x2="112" y2="96" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#f7e6c4" />
                  <stop offset="50%" stopColor="#d4af6a" />
                  <stop offset="100%" stopColor="#9d7838" />
                </linearGradient>
              </defs>
              <path
                d="M56 84 C56 84 14 58 14 31 C14 17 25 8 38 8 C46 8 53 12 56 18 C59 12 66 8 74 8 C87 8 98 17 98 31 C98 58 56 84 56 84Z"
                stroke="url(#walimaHeartGrad)"
                strokeWidth="2.2"
                fill="#150a1a"
                fillOpacity="0.35"
              />
              <text
                x="56"
                y="49"
                textAnchor="middle"
                fill="url(#walimaHeartGrad)"
                fontFamily="Cormorant Garamond, Georgia, serif"
                fontSize="21"
                fontWeight="600"
              >
                {WALIMA_CONFIG.monogramLeft} &amp; {WALIMA_CONFIG.monogramRight}
              </text>
            </svg>
          </div>

          <p
            dir={isUr ? 'rtl' : 'ltr'}
            className={`mx-auto max-w-xl text-[#ecd0c6] leading-relaxed ${
              isUr ? 'font-urdu text-sm sm:text-base' : 'text-xs sm:text-sm'
            }`}
          >
            {isUr ? WALIMA_CONFIG.hostSignOffUr : WALIMA_CONFIG.hostSignOffEn} •{' '}
            {isUr ? WALIMA_CONFIG.hijriDateUr : WALIMA_CONFIG.hijriDateEn}
          </p>

          {/* 2x2 Responsive Grid */}
          <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-left">
            {cells.map((cell) => {
              const Icon = cell.icon;
              return (
                <div
                  key={cell.label}
                  className="rounded-2xl border border-[#d4af6a]/45 bg-[#24122e]/90 p-4 flex items-start gap-3"
                >
                  <Icon className="h-4 w-4 text-[#e8ca8e] shrink-0 mt-1" />
                  <div dir={isUr ? 'rtl' : 'ltr'} className="w-full">
                    <p className="text-[11px] uppercase tracking-wider text-[#e8ca8e]">
                      {cell.label}
                    </p>
                    <p
                      className={`mt-0.5 text-sm font-semibold text-[#fcf5f1] ${
                        isUr ? 'font-urdu' : ''
                      }`}
                    >
                      {cell.value}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* 3 Quick Action Pills (matching Wedding-Card) */}
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <a
              href="#venue-map"
              className="inline-flex items-center gap-2 rounded-full border border-[#f7e6c4]/70 bg-gradient-to-r from-[#b68d4c] via-[#f1dbb0] to-[#d4af6a] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-[#24122e] shadow-md hover:brightness-105 transition-all"
            >
              <MapPin className="h-4 w-4" />
              <span className={isUr ? 'font-urdu text-sm tracking-normal' : ''}>
                {isUr ? 'مقام دیکھیں' : 'Venue Map'}
              </span>
            </a>

            <a
              href={googleCalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-[#d4af6a]/70 bg-[#24122e] px-5 py-2.5 text-xs font-semibold text-[#f7e6c4] hover:bg-[#351a44] transition-colors"
            >
              <CalendarPlus className="h-4 w-4 text-[#e8ca8e]" />
              <span className={isUr ? 'font-urdu text-sm' : ''}>{calCopy.googleCalendarBtn}</span>
            </a>

            <button
              type="button"
              onClick={handleDownloadIcs}
              className="inline-flex items-center gap-2 rounded-full border border-[#d4af6a]/55 px-4 py-2.5 text-xs font-medium text-[#fcf5f1] hover:border-[#f7e6c4] transition-colors cursor-pointer"
            >
              <span className={isUr ? 'font-urdu text-sm' : ''}>
                {isUr ? 'ایپل / کیلنڈر' : 'Apple / .ics'}
              </span>
            </button>
          </div>

          {/* Glowing Floral Candles Base */}
          <svg viewBox="0 0 420 72" fill="none" aria-hidden="true" className="mt-7 mx-auto w-full max-w-[340px]">
            {[46, 70, 344, 368].map((x, idx) => (
              <g key={x}>
                <circle cx={x + 7} cy={idx % 2 === 0 ? 22 : 30} r="11" fill="rgba(232,202,142,0.28)" />
                <rect
                  x={x}
                  y={idx % 2 === 0 ? 28 : 36}
                  width="14"
                  height={idx % 2 === 0 ? 36 : 28}
                  rx="3"
                  fill="#fcf5f1"
                  stroke="#d4af6a"
                  strokeWidth="0.9"
                />
              </g>
            ))}
            <path d="M90 64 C130 50, 175 52, 210 60 C245 52, 290 50, 330 64" stroke="#d4af6a" strokeWidth="1.1" strokeOpacity="0.6" />
            {[138, 176, 210, 244, 282].map((fx, i) => (
              <circle key={fx} cx={fx} cy={i === 2 ? 54 : 58} r={i === 2 ? 8 : 6} fill="#fcf5f1" stroke="#d4af6a" />
            ))}
          </svg>
        </article>
      </div>
    </section>
  );
});
