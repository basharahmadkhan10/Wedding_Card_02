import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, ExternalLink, MapPin, Navigation } from 'lucide-react';
import { WALIMA_CONFIG } from '../../config/walima';
import type { Language } from '../../i18n/translations';
import { TRANSLATIONS } from '../../i18n/translations';

interface VenueMapSectionProps {
  language: Language;
}

/**
 * Matches Wedding-Card 12-column `max-w-5xl` VenueMapSection layout (details left,
 * interactive map right) styled in Imperial Jamuni Plum, Blush-Cream & Antique Gold Borders.
 */
export const VenueMapSection = memo(function VenueMapSection({ language }: VenueMapSectionProps) {
  const copy = TRANSLATIONS[language].venue;
  const isUr = language === 'ur';
  const [copied, setCopied] = useState(false);
  const [shouldLoadMap, setShouldLoadMap] = useState(false);
  const mapWrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = mapWrapRef.current;
    if (!el || shouldLoadMap) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setShouldLoadMap(true);
          observer.disconnect();
        }
      },
      { rootMargin: '280px 0px' },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [shouldLoadMap]);

  const venueName = isUr ? WALIMA_CONFIG.venueNameUr : WALIMA_CONFIG.venueNameEn;
  const venueAddress = isUr ? WALIMA_CONFIG.venueAddressUr : WALIMA_CONFIG.venueAddressEn;
  const embedSrc = useMemo(
    () =>
      `https://www.google.com/maps?q=${encodeURIComponent(
        `${WALIMA_CONFIG.venueNameEn}, ${WALIMA_CONFIG.venueAddressEn}`,
      )}&ll=${WALIMA_CONFIG.latitude},${WALIMA_CONFIG.longitude}&z=17&output=embed`,
    [],
  );
  const deepLinkUrl =
    WALIMA_CONFIG.googleMapsUrl ||
    `https://www.google.com/maps/search/?api=1&query=${WALIMA_CONFIG.latitude},${WALIMA_CONFIG.longitude}`;

  const handleCopyAddress = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(`${venueName}, ${venueAddress}`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Ignore clipboard rejections
    }
  }, [venueAddress, venueName]);

  return (
    <section id="venue-map" className="relative z-20 px-4 py-8 sm:py-10">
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

        <div className="bg-cream-arch overflow-hidden rounded-3xl border-2 border-[#d4af6a]/85 text-[#2d1538] shadow-xl grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between">
            <div dir={isUr ? 'rtl' : 'ltr'}>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#d4af6a]/70 bg-[#2d1538] px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#f7e6c4]">
                <MapPin className="h-3.5 w-3.5 text-[#e8ca8e]" />
                <span className={isUr ? 'font-urdu text-xs tracking-normal' : ''}>
                  {isUr ? 'تقریبِ ولیمہ' : 'Walima Ceremony'}
                </span>
              </span>

              <h3
                className={`mt-4 font-bold text-[#2d1538] ${
                  isUr ? 'font-urdu text-2xl sm:text-3xl' : 'font-editorial text-2xl sm:text-3xl'
                }`}
              >
                {venueName}
              </h3>

              <p
                className={`mt-2 text-[#592647] leading-relaxed ${
                  isUr ? 'font-urdu text-sm' : 'text-sm'
                }`}
              >
                {venueAddress}
              </p>

              <div className="mt-5 rounded-2xl border border-[#d4af6a]/65 bg-[#fcf5f1]/90 p-4 text-xs text-[#592647] space-y-1.5">
                <p>
                  <strong className="text-[#2d1538]">{isUr ? 'تاریخ:' : 'Date:'}</strong>{' '}
                  {isUr ? WALIMA_CONFIG.gregorianDateDisplayUr : WALIMA_CONFIG.gregorianDateDisplayEn}
                </p>
                <p>
                  <strong className="text-[#2d1538]">{isUr ? 'وقت:' : 'Time:'}</strong>{' '}
                  {isUr ? WALIMA_CONFIG.ceremonyTimeUr : WALIMA_CONFIG.ceremonyTimeEn}
                </p>
                <p>
                  <strong className="text-[#2d1538]">{isUr ? 'طعام:' : 'Dinner:'}</strong>{' '}
                  {isUr ? WALIMA_CONFIG.dinnerTimeUr : WALIMA_CONFIG.dinnerTimeEn}
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href={deepLinkUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex flex-1 min-w-[160px] items-center justify-center gap-2 rounded-full border border-[#e8ca8e]/75 bg-gradient-to-r from-[#2d1538] via-[#4e2961] to-[#351a44] px-5 py-3 text-xs font-bold uppercase tracking-wider text-[#fcf5f1] shadow-md hover:brightness-110 transition-all"
              >
                <Navigation className="h-4 w-4 text-[#e8ca8e]" />
                <span className={isUr ? 'font-urdu text-sm tracking-normal' : ''}>
                  {copy.openMapsBtn}
                </span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>

              <button
                type="button"
                onClick={() => void handleCopyAddress()}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-[#d4af6a]/75 bg-[#fcf5f1] px-4 py-3 text-xs font-semibold text-[#4b2140] hover:bg-[#f3e3dc] transition-colors cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4 text-emerald-700" />
                    <span>{isUr ? 'کاپی ہو گیا!' : 'Copied!'}</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" />
                    <span>{isUr ? 'پتہ کاپی کریں' : 'Copy Address'}</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <div
            ref={mapWrapRef}
            className="lg:col-span-7 min-h-[300px] sm:min-h-[360px] bg-[#24122e] flex items-center justify-center relative"
          >
            {shouldLoadMap ? (
              <iframe
                title={venueName}
                src={embedSrc}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-full w-full min-h-[300px] sm:min-h-[360px] border-0"
                allowFullScreen
              />
            ) : (
              <div className="flex flex-col items-center justify-center gap-3 p-6 text-center text-[#f7e6c4]">
                <MapPin className="h-8 w-8 text-[#d4af6a]" />
                <p className="text-xs tracking-wide text-[#e8ca8e]">
                  {venueName} • {WALIMA_CONFIG.latitude}, {WALIMA_CONFIG.longitude}
                </p>
                <button
                  type="button"
                  onClick={() => setShouldLoadMap(true)}
                  className="rounded-full border border-[#d4af6a]/75 bg-[#2d1538] px-4 py-1.5 text-xs font-semibold text-[#f7e6c4] hover:bg-[#351a44] cursor-pointer"
                >
                  {isUr ? 'نقشہ لوڈ کریں' : 'Load Interactive Map'}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
});
