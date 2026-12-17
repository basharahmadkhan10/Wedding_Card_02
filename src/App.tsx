import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { AmbientParticlesCanvas } from './components/AmbientParticlesCanvas';
import { EnvelopeStage } from './components/EnvelopeStage';
import { HangingLanterns } from './components/HangingLanterns';
import { LanguageToggle } from './components/LanguageToggle';
import { NasheedPlayer } from './components/NasheedPlayer';
import { Preloader } from './components/Preloader';
import { StoryPlayerBar } from './components/StoryPlayerBar';
import { HeroArchCard } from './components/sections/HeroArchCard';
import { useCopyProtection } from './hooks/useCopyProtection';
import { useNasheedAudio } from './hooks/useNasheedAudio';
import { useStoryAutoScroll } from './hooks/useStoryAutoScroll';
import { useWakeLock } from './hooks/useWakeLock';
import type { Language } from './i18n/translations';
import { TRANSLATIONS } from './i18n/translations';

// Lazy-loaded below-the-fold sections & /share route
const loadQuranDuaCard = () =>
  import('./components/sections/QuranDuaCard').then((m) => ({ default: m.QuranDuaCard }));
const loadSaveTheDateSection = () =>
  import('./components/sections/SaveTheDateSection').then((m) => ({
    default: m.SaveTheDateSection,
  }));
const loadEventsSection = () =>
  import('./components/sections/EventsSection').then((m) => ({ default: m.EventsSection }));
const loadVenueMapSection = () =>
  import('./components/sections/VenueMapSection').then((m) => ({ default: m.VenueMapSection }));
const loadCalendarReminderSection = () =>
  import('./components/sections/CalendarReminderSection').then((m) => ({
    default: m.CalendarReminderSection,
  }));
const loadWishesRsvpSection = () =>
  import('./components/sections/WishesRsvpSection').then((m) => ({
    default: m.WishesRsvpSection,
  }));
const loadShareCardPage = () => import('./pages/ShareCardPage');

const QuranDuaCard = lazy(loadQuranDuaCard);
const SaveTheDateSection = lazy(loadSaveTheDateSection);
const EventsSection = lazy(loadEventsSection);
const VenueMapSection = lazy(loadVenueMapSection);
const CalendarReminderSection = lazy(loadCalendarReminderSection);
const WishesRsvpSection = lazy(loadWishesRsvpSection);
const ShareCardPage = lazy(loadShareCardPage);

type Stage = 'preloader' | 'envelope' | 'main';

function isShareRoute(): boolean {
  if (typeof window === 'undefined') return false;
  const path = window.location.pathname.replace(/\/+$/, '');
  const params = new URLSearchParams(window.location.search);
  return path === '/share' || params.get('share') === '1';
}

export function App() {
  useCopyProtection();

  const [language, setLanguage] = useState<Language>('en');
  const [stage, setStage] = useState<Stage>('preloader');
  const [showSharePage, setShowSharePage] = useState<boolean>(() => isShareRoute());

  const nasheed = useNasheedAudio();
  const story = useStoryAutoScroll(!showSharePage && stage === 'main');

  // Keep mobile screen awake during Preloader, Envelope sequence, and active Story playback
  useWakeLock(
    !showSharePage && (stage === 'preloader' || stage === 'envelope' || story.isPlaying),
  );

  // Network-aware background chunk prefetch during Preloader/Envelope (respects Save-Data / 2G)
  useEffect(() => {
    if (showSharePage) return;
    const nav = navigator as Navigator & {
      connection?: { saveData?: boolean; effectiveType?: string };
    };
    const isSlowNetwork =
      Boolean(nav.connection?.saveData) ||
      nav.connection?.effectiveType === 'slow-2g' ||
      nav.connection?.effectiveType === '2g';

    const prefetchTimer = window.setTimeout(() => {
      void import('./components/CoupleGlassDome3D');
      void loadQuranDuaCard();
      void loadSaveTheDateSection();
      if (!isSlowNetwork) {
        void loadEventsSection();
        void loadVenueMapSection();
        void loadCalendarReminderSection();
        void loadWishesRsvpSection();
      }
    }, 1200);

    return () => window.clearTimeout(prefetchTimer);
  }, [showSharePage]);

  // Listen to browser history navigation for /share
  useEffect(() => {
    const onPopState = () => {
      setShowSharePage(isShareRoute());
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const toggleLanguage = useCallback(() => {
    setLanguage((prev) => (prev === 'en' ? 'ur' : 'en'));
  }, []);

  const handlePreloaderComplete = useCallback(() => {
    setStage('envelope');
  }, []);

  const handleEnvelopeComplete = useCallback(() => {
    setStage('main');
  }, []);

  const backToInvitation = useCallback(() => {
    window.history.pushState({}, '', '/');
    setShowSharePage(false);
    setStage('main');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const footerCopy = TRANSLATIONS[language].footer;

  return (
    <div className="bg-onyx-luxury relative min-h-[100dvh] w-full overflow-x-hidden text-[#fae0d4]">
      {/* Subtle embroidered royal crimson velvet texture overlay */}
      <div className="pointer-events-none fixed inset-0 z-0 bg-velvet-embroidery opacity-25" />

      {/* Ambient Floating Particles */}
      <AmbientParticlesCanvas />

      {/* Hanging Islamic Lanterns (positioned away from top-left toggle) */}
      <HangingLanterns />

      {/* Top-Left Bilingual Toggle */}
      <LanguageToggle language={language} onToggle={toggleLanguage} />

      {showSharePage ? (
        <Suspense
          fallback={
            <div className="flex min-h-[100dvh] items-center justify-center text-sm text-[#e6ba8a]">
              Loading Studio...
            </div>
          }
        >
          <ShareCardPage language={language} onBackToInvitation={backToInvitation} />
        </Suspense>
      ) : (
        <>
          {stage === 'preloader' && (
            <Preloader language={language} onComplete={handlePreloaderComplete} />
          )}

          {stage === 'envelope' && (
            <EnvelopeStage
              language={language}
              onStartAudio={nasheed.startAudio}
              onComplete={handleEnvelopeComplete}
            />
          )}

          {stage === 'main' && (
            <main className="relative z-20 pb-24">
              <StoryPlayerBar
                language={language}
                isPlaying={story.isPlaying}
                isComplete={story.isComplete}
                isWaitingInitial={story.isWaitingInitial}
                activeCheckpoint={story.activeCheckpoint}
                onPlayResume={story.startOrResume}
                onPause={story.pause}
                onRestart={story.restart}
              />

              <HeroArchCard language={language} />

              <Suspense
                fallback={
                  <div className="mx-auto my-8 h-48 max-w-lg animate-pulse rounded-3xl bg-[#290710]/60" />
                }
              >
                <QuranDuaCard
                  language={language}
                  isCheckpointActive={story.activeCheckpoint === 'chapter-quran'}
                  onCompleteCheckpoint={story.completeCheckpoint}
                />

                <SaveTheDateSection
                  language={language}
                  isCheckpointActive={story.activeCheckpoint === 'save-the-date'}
                  onCompleteCheckpoint={story.completeCheckpoint}
                />

                <EventsSection language={language} />

                <VenueMapSection language={language} />

                <CalendarReminderSection
                  language={language}
                  isCheckpointActive={story.activeCheckpoint === 'calendar-save'}
                  onCompleteCheckpoint={story.completeCheckpoint}
                />

                <WishesRsvpSection
                  language={language}
                  isCheckpointActive={story.activeCheckpoint === 'duas-rsvp'}
                  onCompleteCheckpoint={story.completeCheckpoint}
                />
              </Suspense>

              {/* Closing Dua */}
              <footer className="relative z-20 mx-auto max-w-lg px-4 pt-6 pb-8 text-center">
                <p dir="rtl" lang="ar" className="font-arabic text-xl text-rosegold-gradient">
                  {footerCopy.duaClosing}
                </p>
              </footer>

              <NasheedPlayer
                language={language}
                isPlaying={nasheed.isPlaying}
                isAmbientFallback={nasheed.isAmbientFallback}
                onToggle={nasheed.toggleAudio}
              />
            </main>
          )}
        </>
      )}
    </div>
  );
}

export default App;
