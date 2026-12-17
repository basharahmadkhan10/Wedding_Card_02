import { type FormEvent, memo, useCallback, useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { CheckCircle2, ChevronLeft, ChevronRight, Heart, Send, Users } from 'lucide-react';
import type { Language } from '../../i18n/translations';
import { TRANSLATIONS } from '../../i18n/translations';
import type { StoryCheckpointId } from '../../hooks/useStoryAutoScroll';

export interface RsvpGuestItem {
  id?: string;
  name: string;
  dua: string;
  createdAt: string;
}

interface WishesRsvpSectionProps {
  language: Language;
  isCheckpointActive: boolean;
  onCompleteCheckpoint: (id: StoryCheckpointId) => void;
}

const PAGE_SIZE = 3;

/**
 * Compact "Accept Invitation" card showing ONLY 3 accepted guests at a time with pagination + total count.
 */
export const WishesRsvpSection = memo(function WishesRsvpSection({
  language,
  isCheckpointActive,
  onCompleteCheckpoint,
}: WishesRsvpSectionProps) {
  const copy = TRANSLATIONS[language].rsvp;
  const isUr = language === 'ur';

  const [guestName, setGuestName] = useState('');
  const [selectedDuaIndex, setSelectedDuaIndex] = useState(0);
  const [items, setItems] = useState<RsvpGuestItem[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoadingPage, setIsLoadingPage] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const offlineItemsRef = useRef<RsvpGuestItem[]>([]);

  const fetchPage = useCallback(async (targetPage: number) => {
    const safePage = Math.max(1, targetPage);
    setIsLoadingPage(true);
    try {
      const res = await fetch(`/api/rsvp?page=${safePage}`);
      if (!res.ok) {
        console.error('[Walima DB] /api/rsvp failed:', res.status, await res.text());
        throw new Error('API unavailable');
      }
      const data = (await res.json()) as {
        items?: RsvpGuestItem[];
        totalCount?: number;
        page?: number;
        totalPages?: number;
        dbConnected?: boolean;
        dbReason?: string;
      };
      if (data.dbConnected === false && data.dbReason) {
        console.warn('[Walima DB] RSVP API fallback active:', data.dbReason);
      }
      setItems(Array.isArray(data.items) ? data.items.slice(0, PAGE_SIZE) : []);
      const countVal = typeof data.totalCount === 'number' ? data.totalCount : 0;
      setTotalCount(countVal);
      setPage(typeof data.page === 'number' ? data.page : safePage);
      setTotalPages(
        typeof data.totalPages === 'number'
          ? data.totalPages
          : Math.max(1, Math.ceil(countVal / PAGE_SIZE)),
      );
    } catch {
      const localList = offlineItemsRef.current;
      const calcTotal = Math.max(1, Math.ceil(localList.length / PAGE_SIZE));
      const clampedPage = Math.min(safePage, calcTotal);
      const start = (clampedPage - 1) * PAGE_SIZE;
      setItems(localList.slice(start, start + PAGE_SIZE));
      setTotalCount(localList.length);
      setPage(clampedPage);
      setTotalPages(calcTotal);
    } finally {
      setIsLoadingPage(false);
    }
  }, []);

  useEffect(() => {
    void fetchPage(1);
  }, [fetchPage]);

  const handleSubmit = useCallback(
    async (event: FormEvent) => {
      event.preventDefault();
      const trimmed = guestName.trim();
      if (!trimmed) {
        setErrorMsg(copy.nameRequired);
        return;
      }

      setErrorMsg('');
      setIsSubmitting(true);
      const chosenDua = copy.presetDuas[selectedDuaIndex] ?? copy.presetDuas[0];

      try {
        const res = await fetch('/api/rsvp', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: trimmed, dua: chosenDua }),
        });

        if (res.ok) {
          const data = (await res.json()) as {
            items?: RsvpGuestItem[];
            totalCount?: number;
            page?: number;
            totalPages?: number;
          };
          if (Array.isArray(data.items)) {
            setItems(data.items.slice(0, PAGE_SIZE));
          }
          if (typeof data.totalCount === 'number') {
            setTotalCount(data.totalCount);
          }
          setPage(typeof data.page === 'number' ? data.page : 1);
          setTotalPages(typeof data.totalPages === 'number' ? data.totalPages : 1);
        } else {
          throw new Error('Request failed');
        }
      } catch {
        // Optimistically show guest acceptance & preserve local pagination if offline without API
        offlineItemsRef.current = [
          {
            id: `local-${Date.now()}`,
            name: trimmed,
            dua: chosenDua,
            createdAt: new Date().toISOString(),
          },
          ...offlineItemsRef.current,
        ];
        const total = offlineItemsRef.current.length;
        setItems(offlineItemsRef.current.slice(0, PAGE_SIZE));
        setTotalCount(total);
        setPage(1);
        setTotalPages(Math.max(1, Math.ceil(total / PAGE_SIZE)));
      } finally {
        setIsSubmitting(false);
        setSubmitted(true);
        setGuestName('');
        onCompleteCheckpoint('duas-rsvp');
        try {
          void confetti({
            particleCount: 48,
            spread: 72,
            origin: { y: 0.72 },
            colors: ['#d4af6a', '#4e2961', '#d9b2ad', '#f7e6c4'],
            disableForReducedMotion: true,
          });
        } catch {
          // Ignore confetti errors
        }
      }
    },
    [copy.nameRequired, copy.presetDuas, guestName, onCompleteCheckpoint, selectedDuaIndex],
  );

  const handlePrevPage = useCallback(() => {
    if (page > 1 && !isLoadingPage) {
      void fetchPage(page - 1);
    }
  }, [fetchPage, isLoadingPage, page]);

  const handleNextPage = useCallback(() => {
    if (page < totalPages && !isLoadingPage) {
      void fetchPage(page + 1);
    }
  }, [fetchPage, isLoadingPage, page, totalPages]);

  return (
    <section id="duas-rsvp" className="relative z-20 px-4 py-8 sm:py-10">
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

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div
            className={`lg:col-span-6 bg-cream-arch rounded-3xl border-2 border-[#d4af6a]/85 p-6 sm:p-8 shadow-xl transition-all duration-300 ${
              isCheckpointActive ? 'checkpoint-active-ring scale-[1.01]' : ''
            }`}
          >
            <div className="text-center">
              <div className="inline-flex items-center gap-2 text-[#592647]">
                <Heart className="h-4 w-4 text-[#7a3b5c]" />
                <span
                  dir={isUr ? 'rtl' : 'ltr'}
                  className={`text-xs font-bold tracking-[0.2em] ${
                    isUr ? 'font-urdu text-base tracking-normal' : 'uppercase'
                  }`}
                >
                  {copy.sectionTitle}
                </span>
              </div>

              <p
                dir={isUr ? 'rtl' : 'ltr'}
                className={`mt-2 text-xs sm:text-sm text-[#592647]/85 ${
                  isUr ? 'font-urdu text-sm' : ''
                }`}
              >
                {copy.subtitle}
              </p>

              {/* Total Accepted Badge */}
              <div className="mt-3 inline-flex items-center gap-2 rounded-full border border-[#d4af6a]/65 bg-[#fcf5f1]/90 px-4 py-1 text-xs font-semibold text-[#4b2140]">
                <Users className="h-3.5 w-3.5 text-[#7a3b5c]" />
                <span className="font-bold text-[#4b2140] tabular-nums">{totalCount}</span>
                <span className={isUr ? 'font-urdu text-xs' : ''}>{copy.totalAcceptedLabel}</span>
              </div>
            </div>

            <form onSubmit={(e) => void handleSubmit(e)} className="mt-5 space-y-4">
              <div>
                <input
                  type="text"
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder={copy.namePlaceholder}
                  maxLength={80}
                  dir={isUr ? 'rtl' : 'ltr'}
                  className={`w-full rounded-2xl border border-[#d4af6a]/65 bg-[#fcf5f1]/95 px-4 py-3 text-sm text-[#2d1538] placeholder-[#7a566b]/65 outline-none transition focus:border-[#4e2961] focus:ring-2 focus:ring-[#d4af6a]/30 ${
                    isUr ? 'font-urdu text-base' : ''
                  }`}
                />
              </div>

              <div>
                <p
                  dir={isUr ? 'rtl' : 'ltr'}
                  className={`mb-2 text-xs font-semibold text-[#4b2140] ${
                    isUr ? 'font-urdu text-sm text-right' : ''
                  }`}
                >
                  {copy.duaLabel}
                </p>
                <div className="grid grid-cols-1 gap-2">
                  {copy.presetDuas.map((duaText, idx) => {
                    const active = selectedDuaIndex === idx;
                    return (
                      <button
                        key={duaText}
                        type="button"
                        onClick={() => setSelectedDuaIndex(idx)}
                        dir={isUr ? 'rtl' : 'ltr'}
                        className={`rounded-2xl border px-3.5 py-2.5 text-xs transition-all cursor-pointer ${
                          isUr ? 'font-urdu text-sm text-right' : 'text-left'
                        } ${
                          active
                            ? 'border-[#d4af6a] bg-[#d9b2ad]/35 font-semibold text-[#2d1538] shadow-xs'
                            : 'border-[#d4af6a]/40 bg-[#fcf5f1]/80 text-[#4b2140]/85 hover:bg-[#fcf5f1]'
                        }`}
                      >
                        {duaText}
                      </button>
                    );
                  })}
                </div>
              </div>

              {errorMsg && (
                <p
                  dir={isUr ? 'rtl' : 'ltr'}
                  className={`text-xs font-medium text-[#7a3b5c] ${isUr ? 'font-urdu text-sm' : ''}`}
                >
                  {errorMsg}
                </p>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#e8ca8e]/80 bg-gradient-to-r from-[#2d1538] via-[#4e2961] to-[#351a44] px-6 py-3.5 text-sm font-semibold text-[#fcf5f1] shadow-lg transition hover:brightness-110 active:scale-95 disabled:opacity-65 cursor-pointer"
              >
                {submitted ? (
                  <CheckCircle2 className="h-4 w-4 text-[#f7e6c4]" />
                ) : (
                  <Send className="h-4 w-4 text-[#e8ca8e]" />
                )}
                <span className={isUr ? 'font-urdu text-base leading-none' : ''}>
                  {isSubmitting
                    ? copy.submittingBtn
                    : submitted
                      ? copy.submittedBtn
                      : copy.submitBtn}
                </span>
              </button>
            </form>
          </div>

          {/* Right Column: Latest 3 Accepted Guest Cards ONLY with Pagination */}
          <div className="lg:col-span-6 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2 px-1">
              <h3
                dir={isUr ? 'rtl' : 'ltr'}
                className={`font-editorial text-xl font-semibold text-[#f7e6c4] flex items-center gap-2 ${
                  isUr ? 'font-urdu text-2xl' : ''
                }`}
              >
                <Users className="h-5 w-5 text-[#e8ca8e]" />
                <span>
                  {copy.recentGuestsTitle} ({totalCount})
                </span>
              </h3>
              <span
                dir={isUr ? 'rtl' : 'ltr'}
                className={`text-[11px] text-[#e8ca8e]/80 ${isUr ? 'font-urdu text-xs' : ''}`}
              >
                {copy.pageSummary}
              </span>
            </div>

            {items.length === 0 ? (
              <div className="bg-velvet-card rounded-2xl border border-[#d4af6a]/55 p-5 text-xs sm:text-sm text-[#ecd0c6]">
                {isUr
                  ? 'پہلے مہمان بنیں اور دعوت قبول کر کے دعا بھیجیں۔'
                  : 'Be the first to accept the invitation and share a Dua for Rumana & Zakaullah.'}
              </div>
            ) : (
              <>
                <div className={`space-y-3 transition-opacity ${isLoadingPage ? 'opacity-65' : ''}`}>
                  {items.slice(0, PAGE_SIZE).map((item, idx) => (
                    <div
                      key={item.id ?? `${item.name}-${idx}`}
                      dir={isUr ? 'rtl' : 'ltr'}
                      className="bg-velvet-card rounded-2xl border border-[#d4af6a]/60 p-4 shadow-md"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-editorial text-lg font-semibold text-[#f7e6c4]">
                          {item.name}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full border border-[#d4af6a]/45 bg-[#24122e] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#e8ca8e]">
                          <CheckCircle2 className="h-3 w-3 text-[#d4af6a]" />
                          {isUr ? 'قبول' : 'Accepted'}
                        </span>
                      </div>
                      <p
                        className={`mt-2 text-xs sm:text-sm text-[#fcf5f1]/90 leading-relaxed ${
                          isUr ? 'font-urdu text-sm' : 'italic'
                        }`}
                      >
                        “{item.dua}”
                      </p>
                    </div>
                  ))}
                </div>

                {totalPages > 1 && (
                  <div className="flex items-center justify-between gap-3 pt-1 px-1">
                    <button
                      type="button"
                      onClick={handlePrevPage}
                      disabled={page <= 1 || isLoadingPage}
                      className="inline-flex items-center gap-1 rounded-full border border-[#d4af6a]/65 bg-[#24122e]/90 px-3.5 py-1.5 text-xs font-semibold text-[#f7e6c4] transition hover:border-[#f7e6c4] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                    >
                      <ChevronLeft className="h-3.5 w-3.5 text-[#e8ca8e]" />
                      <span className={isUr ? 'font-urdu text-xs leading-none' : ''}>
                        {copy.prevPage}
                      </span>
                    </button>

                    <span className="text-xs font-medium tracking-wider text-[#e8ca8e] tabular-nums">
                      {page} / {totalPages}
                    </span>

                    <button
                      type="button"
                      onClick={handleNextPage}
                      disabled={page >= totalPages || isLoadingPage}
                      className="inline-flex items-center gap-1 rounded-full border border-[#d4af6a]/65 bg-[#24122e]/90 px-3.5 py-1.5 text-xs font-semibold text-[#f7e6c4] transition hover:border-[#f7e6c4] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                    >
                      <span className={isUr ? 'font-urdu text-xs leading-none' : ''}>
                        {copy.nextPage}
                      </span>
                      <ChevronRight className="h-3.5 w-3.5 text-[#e8ca8e]" />
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
});
