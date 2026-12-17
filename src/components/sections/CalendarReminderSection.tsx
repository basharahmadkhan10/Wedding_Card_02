import { memo, useCallback, useMemo, useState } from 'react';
import { CalendarCheck2, CalendarPlus, Download } from 'lucide-react';
import { WALIMA_CONFIG } from '../../config/walima';
import type { Language } from '../../i18n/translations';
import { TRANSLATIONS } from '../../i18n/translations';
import type { StoryCheckpointId } from '../../hooks/useStoryAutoScroll';

interface CalendarReminderSectionProps {
  language: Language;
  isCheckpointActive: boolean;
  onCompleteCheckpoint: (id: StoryCheckpointId) => void;
}

function buildCompactTimestamp(isoDate: string, time24: string): string {
  const cleanDate = isoDate.replace(/-/g, '');
  const cleanTime = time24.replace(/:/g, '');
  return `${cleanDate}T${cleanTime}00`;
}

/**
 * Synchronous Google Calendar URL + .ICS file download (no async awaits before window.open
 * so first-tap works reliably without mobile/desktop popup blockers).
 */
export const CalendarReminderSection = memo(function CalendarReminderSection({
  language,
  isCheckpointActive,
  onCompleteCheckpoint,
}: CalendarReminderSectionProps) {
  const copy = TRANSLATIONS[language].calendar;
  const isUr = language === 'ur';
  const [savedNotice, setSavedNotice] = useState(false);

  const eventTitle = `${copy.eventTitlePrefix} - ${WALIMA_CONFIG.brideName} & ${WALIMA_CONFIG.groomName}`;

  const googleCalendarUrl = useMemo(() => {
    const startLocal = buildCompactTimestamp(WALIMA_CONFIG.isoDate, WALIMA_CONFIG.startTime24);
    const endLocal = buildCompactTimestamp(WALIMA_CONFIG.isoDate, WALIMA_CONFIG.endTime24);
    const location = `${WALIMA_CONFIG.venueNameEn}, ${WALIMA_CONFIG.venueAddressEn}`;
    const details = `${WALIMA_CONFIG.hostSignOffEn}. ${WALIMA_CONFIG.ceremonyTimeEn} | ${WALIMA_CONFIG.dinnerTimeEn}. Maps: ${WALIMA_CONFIG.googleMapsUrl}`;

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

  const handleGoogleTap = useCallback(() => {
    setSavedNotice(true);
    onCompleteCheckpoint('calendar-save');
  }, [onCompleteCheckpoint]);

  const handleDownloadIcs = useCallback(() => {
    const startLocal = buildCompactTimestamp(WALIMA_CONFIG.isoDate, WALIMA_CONFIG.startTime24);
    const endLocal = buildCompactTimestamp(WALIMA_CONFIG.isoDate, WALIMA_CONFIG.endTime24);
    const uid = `walima-${WALIMA_CONFIG.isoDate}-${WALIMA_CONFIG.monogramLeft}${WALIMA_CONFIG.monogramRight}@walima.invite`;
    const location = `${WALIMA_CONFIG.venueNameEn}, ${WALIMA_CONFIG.venueAddressEn}`;
    const description = `${WALIMA_CONFIG.hostSignOffEn}\\n${WALIMA_CONFIG.ceremonyTimeEn}\\n${WALIMA_CONFIG.dinnerTimeEn}\\nMaps: ${WALIMA_CONFIG.googleMapsUrl}`;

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

    setSavedNotice(true);
    onCompleteCheckpoint('calendar-save');
  }, [onCompleteCheckpoint]);

  return (
    <section id="calendar-save" className="relative z-20 px-4 py-8">
      <div
        className={`bg-velvet-card mx-auto max-w-4xl rounded-3xl border-2 border-[#d4af6a]/70 p-6 sm:p-10 text-[#fcf5f1] transition-all duration-300 ${
          isCheckpointActive ? 'checkpoint-active-ring scale-[1.01]' : ''
        }`}
      >
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div dir={isUr ? 'rtl' : 'ltr'} className="max-w-xl text-left">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#d4af6a]/55 bg-[#24122e] px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#e8ca8e]">
              <CalendarCheck2 className="h-3.5 w-3.5" />
              <span className={isUr ? 'font-urdu text-sm tracking-normal' : ''}>{copy.modalTitle}</span>
            </div>

            <h2
              className={`mt-3 text-rosegold-gradient ${
                isUr ? 'font-urdu text-2xl sm:text-3xl font-bold' : 'font-editorial text-2xl sm:text-3xl font-semibold'
              }`}
            >
              {copy.sectionTitle}
            </h2>

            <p
              className={`mt-2 text-xs sm:text-sm text-[#fcf5f1]/85 leading-relaxed ${
                isUr ? 'font-urdu text-sm' : ''
              }`}
            >
              {copy.subtitle} • {eventTitle}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row md:flex-col gap-3 shrink-0">
            <a
              href={googleCalendarUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={handleGoogleTap}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-[#e8ca8e]/75 bg-gradient-to-r from-[#2d1538] via-[#4e2961] to-[#351a44] px-5 py-3 text-xs sm:text-sm font-semibold text-[#fcf5f1] shadow-lg transition hover:brightness-110 active:scale-95"
            >
              <CalendarPlus className="h-4 w-4 text-[#f7e6c4]" />
              <span className={isUr ? 'font-urdu text-base leading-none' : ''}>
                {copy.googleCalendarBtn}
              </span>
            </a>

            <button
              type="button"
              onClick={handleDownloadIcs}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-[#d4af6a]/65 bg-[#1b0d24]/92 px-5 py-3 text-xs sm:text-sm font-semibold text-[#f7e6c4] transition hover:border-[#f7e6c4] hover:bg-[#2d1538] active:scale-95 cursor-pointer"
            >
              <Download className="h-4 w-4 text-[#e8ca8e]" />
              <span className={isUr ? 'font-urdu text-base leading-none' : ''}>
                {copy.appleIcsBtn}
              </span>
            </button>

            {savedNotice && (
              <p
                dir={isUr ? 'rtl' : 'ltr'}
                className={`text-center text-xs font-medium text-[#e8ca8e] ${
                  isUr ? 'font-urdu text-sm' : ''
                }`}
              >
                {copy.savedFeedback}
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
});
