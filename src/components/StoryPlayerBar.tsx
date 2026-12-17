import { memo, useCallback, useEffect, useRef, useState } from 'react';
import { Film, Pause, Play, RotateCcw } from 'lucide-react';
import type { Language } from '../i18n/translations';
import { TRANSLATIONS } from '../i18n/translations';
import type { StoryCheckpointId } from '../hooks/useStoryAutoScroll';

interface StoryChapter {
  id: string;
  label: { en: string; ur: string };
}

const STORY_CHAPTERS: StoryChapter[] = [
  { id: 'chapter-welcome', label: { en: 'Invitation', ur: 'دعوت نامہ' } },
  { id: 'chapter-quran', label: { en: 'Blessing', ur: 'قرآنی دعا' } },
  { id: 'save-the-date', label: { en: 'Save Date', ur: 'تاریخ' } },
  { id: 'walima-program', label: { en: 'Walima', ur: 'ولیمہ' } },
  { id: 'venue-map', label: { en: 'Map', ur: 'مقام' } },
  { id: 'calendar-save', label: { en: 'Calendar', ur: 'کیلنڈر' } },
  { id: 'duas-rsvp', label: { en: 'Accept', ur: 'قبولیت' } },
];

interface StoryPlayerBarProps {
  language: Language;
  isPlaying: boolean;
  isComplete: boolean;
  isWaitingInitial: boolean;
  activeCheckpoint: StoryCheckpointId | null;
  onPlayResume: () => void;
  onPause: () => void;
  onRestart: () => void;
}

/**
 * Floating bottom-left Story Player matching Wedding-Card dimensions & chapter dots,
 * styled in Imperial Jamuni Plum & Antique Gold Borders.
 */
export const StoryPlayerBar = memo(function StoryPlayerBar({
  language,
  isPlaying,
  isComplete,
  isWaitingInitial,
  activeCheckpoint,
  onPlayResume,
  onPause,
  onRestart,
}: StoryPlayerBarProps) {
  const copy = TRANSLATIONS[language].storyBar;
  const [activeIndex, setActiveIndex] = useState(0);
  const cachedOffsetsRef = useRef<number[]>([]);

  const measureOffsets = useCallback(() => {
    cachedOffsetsRef.current = STORY_CHAPTERS.map((ch) => {
      const el = document.getElementById(ch.id);
      return el ? el.offsetTop : Number.MAX_SAFE_INTEGER;
    });
  }, []);

  useEffect(() => {
    measureOffsets();
    const ro = new ResizeObserver(measureOffsets);
    ro.observe(document.body);
    window.addEventListener('resize', measureOffsets, { passive: true });

    let ticking = false;
    const handleScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        ticking = false;
        const scrollMid = window.scrollY + window.innerHeight * 0.42;
        const offsets = cachedOffsetsRef.current;
        let current = 0;
        for (let i = 0; i < offsets.length; i += 1) {
          if (offsets[i] <= scrollMid) current = i;
        }
        setActiveIndex((prev) => (prev === current ? prev : current));
      });
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measureOffsets);
      window.removeEventListener('scroll', handleScroll);
    };
  }, [measureOffsets]);

  const jumpToChapter = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const statusLabel = (() => {
    if (activeCheckpoint === 'chapter-quran') return copy.checkpoints.quran;
    if (activeCheckpoint === 'save-the-date') return copy.checkpoints.saveDate;
    if (activeCheckpoint === 'calendar-save') return copy.checkpoints.calendar;
    if (activeCheckpoint === 'duas-rsvp') return copy.checkpoints.rsvp;
    if (isWaitingInitial) return language === 'ur' ? '3D دیکھیں (5s)' : 'Explore 3D (5s)';
    if (isComplete) return copy.restart;
    if (isPlaying) return copy.pause;
    return copy.resume;
  })();

  return (
    <div className="fixed bottom-4 left-4 z-50 flex items-center gap-2 max-w-[calc(100vw-11rem)]">
      <button
        type="button"
        onClick={isPlaying ? onPause : isComplete ? onRestart : onPlayResume}
        aria-pressed={isPlaying}
        className="inline-flex items-center gap-2 rounded-full border border-[#d4af6a]/75 bg-[#24122e]/95 px-3.5 py-2.5 text-xs font-semibold text-[#f7e6c4] shadow-xl hover:border-[#f7e6c4] transition-colors cursor-pointer"
      >
        {isPlaying ? (
          <Pause className="h-3.5 w-3.5 text-[#e8ca8e]" />
        ) : isComplete ? (
          <RotateCcw className="h-3.5 w-3.5 text-[#e8ca8e]" />
        ) : (
          <Play className="h-3.5 w-3.5 text-[#e8ca8e]" />
        )}
        <span className={language === 'ur' ? 'font-urdu text-xs leading-none' : ''}>
          {statusLabel}
        </span>
      </button>

      {/* Desktop Chapter Dots */}
      <div
        aria-label="Story chapters"
        className="hidden lg:flex items-center gap-1.5 rounded-full border border-[#d4af6a]/55 bg-[#24122e]/95 px-3 py-2 text-[11px] text-[#fcf5f1] shadow-xl"
      >
        <Film className="h-3.5 w-3.5 text-[#e8ca8e] mr-1" aria-hidden="true" />
        {STORY_CHAPTERS.map((ch, idx) => (
          <button
            key={ch.id}
            type="button"
            title={ch.label[language]}
            aria-label={ch.label[language]}
            onClick={() => jumpToChapter(ch.id)}
            className={`h-2 rounded-full transition-all cursor-pointer ${
              idx === activeIndex
                ? 'w-6 bg-[#d4af6a]'
                : 'w-2 bg-[#d4af6a]/40 hover:bg-[#e8ca8e]/75'
            }`}
          />
        ))}
        <span className="ml-1.5 text-[#f7e6c4] font-medium">
          {STORY_CHAPTERS[activeIndex]?.label[language]}
        </span>
      </div>
    </div>
  );
});
