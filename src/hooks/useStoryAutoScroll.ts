import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

export type StoryCheckpointId =
  | 'chapter-quran'
  | 'save-the-date'
  | 'calendar-save'
  | 'duas-rsvp';

interface CachedCheckpoint {
  id: StoryCheckpointId;
  targetScrollY: number;
}

const CHECKPOINT_IDS: StoryCheckpointId[] = [
  'chapter-quran',
  'save-the-date',
  'calendar-save',
  'duas-rsvp',
];

const SCROLL_SPEED_PX_PER_SEC = 88;

export interface StoryAutoScrollState {
  isPlaying: boolean;
  isComplete: boolean;
  isWaitingInitial: boolean;
  activeCheckpoint: StoryCheckpointId | null;
  progress: number;
  startOrResume: () => void;
  pause: () => void;
  restart: () => void;
  completeCheckpoint: (id: StoryCheckpointId) => void;
}

/**
 * Guided story auto-scroll (~88 px/s) using requestAnimationFrame and cached
 * DOM bounds updated via ResizeObserver + MutationObserver (zero per-frame reflow).
 * Waits 5 seconds on home Hero page so guests can interact with the 3D couple dome.
 */
export function useStoryAutoScroll(enabled: boolean): StoryAutoScrollState {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [isWaitingInitial, setIsWaitingInitial] = useState(true);
  const [activeCheckpoint, setActiveCheckpoint] = useState<StoryCheckpointId | null>(null);
  const [progress, setProgress] = useState(0);

  const cachedBoundsRef = useRef<CachedCheckpoint[]>([]);
  const maxScrollRef = useRef(1);
  const completedSetRef = useRef<Set<StoryCheckpointId>>(new Set());
  const isPlayingRef = useRef(false);
  const activeCheckpointRef = useRef<StoryCheckpointId | null>(null);
  const rafIdRef = useRef<number | null>(null);
  const resumeTimeoutRef = useRef<number | null>(null);
  const touchStartYRef = useRef<number | null>(null);
  const lastTimestampRef = useRef<number | null>(null);
  const lastProgressUpdateRef = useRef<number>(0);
  const currentYRef = useRef(0);

  const recomputeBounds = useCallback(() => {
    const viewportH = window.innerHeight;
    const docHeight = document.documentElement.scrollHeight;
    maxScrollRef.current = Math.max(1, docHeight - viewportH);

    const nextBounds: CachedCheckpoint[] = [];
    for (const id of CHECKPOINT_IDS) {
      const el = document.getElementById(id);
      if (el) {
        const rect = el.getBoundingClientRect();
        const absoluteTop = window.scrollY + rect.top;
        // Center/position section nicely below top bar
        const desiredOffset = Math.max(76, (viewportH - Math.min(rect.height, viewportH * 0.72)) * 0.4);
        const targetScrollY = Math.min(
          maxScrollRef.current,
          Math.max(0, absoluteTop - desiredOffset),
        );
        nextBounds.push({ id, targetScrollY });
      }
    }
    cachedBoundsRef.current = nextBounds;
  }, []);

  const stopRaf = useCallback(() => {
    if (rafIdRef.current !== null) {
      cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
    lastTimestampRef.current = null;
  }, []);

  const pause = useCallback(() => {
    isPlayingRef.current = false;
    setIsPlaying(false);
    stopRaf();
  }, [stopRaf]);

  const tick = useCallback(
    (timestamp: number) => {
      if (!isPlayingRef.current || activeCheckpointRef.current !== null) {
        stopRaf();
        return;
      }

      if (lastTimestampRef.current === null) {
        lastTimestampRef.current = timestamp;
        currentYRef.current = window.scrollY;
        rafIdRef.current = requestAnimationFrame(tick);
        return;
      }

      const deltaSec = Math.min(0.05, (timestamp - lastTimestampRef.current) / 1000);
      lastTimestampRef.current = timestamp;

      const nextY = Math.min(
        maxScrollRef.current,
        currentYRef.current + SCROLL_SPEED_PX_PER_SEC * deltaSec,
      );

      // Check if we crossed any uncompleted checkpoint
      for (const cp of cachedBoundsRef.current) {
        if (!completedSetRef.current.has(cp.id) && nextY >= cp.targetScrollY) {
          currentYRef.current = cp.targetScrollY;
          window.scrollTo({ top: cp.targetScrollY, behavior: 'auto' });
          setProgress(Math.min(1, cp.targetScrollY / maxScrollRef.current));

          activeCheckpointRef.current = cp.id;
          setActiveCheckpoint(cp.id);
          isPlayingRef.current = false;
          setIsPlaying(false);
          if (cp.id === 'duas-rsvp') {
            setIsComplete(true);
          }
          stopRaf();
          return;
        }
      }

      currentYRef.current = nextY;
      window.scrollTo({ top: nextY, behavior: 'auto' });

      // Throttle React progress state updates to ~6 Hz to avoid 60fps re-renders across App
      if (timestamp - lastProgressUpdateRef.current >= 160) {
        lastProgressUpdateRef.current = timestamp;
        setProgress(Math.min(1, nextY / maxScrollRef.current));
      }

      if (nextY >= maxScrollRef.current - 2) {
        setProgress(1);
        isPlayingRef.current = false;
        setIsPlaying(false);
        setIsComplete(true);
        stopRaf();
        return;
      }

      rafIdRef.current = requestAnimationFrame(tick);
    },
    [stopRaf],
  );

  const startOrResume = useCallback(() => {
    if (!enabled) return;
    setIsWaitingInitial(false);
    recomputeBounds();
    const startY = window.scrollY;
    for (const cp of cachedBoundsRef.current) {
      if (cp.targetScrollY < startY - 40) {
        completedSetRef.current.add(cp.id);
      }
    }
    activeCheckpointRef.current = null;
    setActiveCheckpoint(null);
    setIsComplete(false);
    isPlayingRef.current = true;
    setIsPlaying(true);
    currentYRef.current = startY;
    stopRaf();
    rafIdRef.current = requestAnimationFrame(tick);
  }, [enabled, recomputeBounds, stopRaf, tick]);

  const restart = useCallback(() => {
    setIsWaitingInitial(false);
    completedSetRef.current.clear();
    activeCheckpointRef.current = null;
    setActiveCheckpoint(null);
    setIsComplete(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
    currentYRef.current = 0;
    setProgress(0);
    recomputeBounds();
    isPlayingRef.current = true;
    setIsPlaying(true);
    stopRaf();
    rafIdRef.current = requestAnimationFrame(tick);
  }, [recomputeBounds, stopRaf, tick]);

  const completeCheckpoint = useCallback(
    (id: StoryCheckpointId) => {
      const idx = CHECKPOINT_IDS.indexOf(id);
      for (let i = 0; i <= idx; i += 1) {
        completedSetRef.current.add(CHECKPOINT_IDS[i]);
      }
      if (activeCheckpointRef.current === id) {
        activeCheckpointRef.current = null;
        setActiveCheckpoint(null);
      }

      if (id === 'duas-rsvp') {
        setIsComplete(true);
        return;
      }

      // Always resume story smoothly after tapping an interactive checkpoint (such as Save the Date)
      if (!isPlayingRef.current) {
        if (resumeTimeoutRef.current !== null) {
          window.clearTimeout(resumeTimeoutRef.current);
        }
        setIsWaitingInitial(false);
        resumeTimeoutRef.current = window.setTimeout(() => {
          resumeTimeoutRef.current = null;
          recomputeBounds();
          isPlayingRef.current = true;
          setIsPlaying(true);
          currentYRef.current = window.scrollY;
          stopRaf();
          rafIdRef.current = requestAnimationFrame(tick);
        }, 520);
      }
    },
    [recomputeBounds, stopRaf, tick],
  );

  // Observe layout mutations/resizes cleanly off the animation hot-path
  useEffect(() => {
    if (!enabled) return;

    recomputeBounds();

    const resizeObserver = new ResizeObserver(() => {
      recomputeBounds();
    });
    resizeObserver.observe(document.body);

    const mutationObserver = new MutationObserver(() => {
      recomputeBounds();
    });
    mutationObserver.observe(document.body, {
      childList: true,
      subtree: true,
    });

    const handleUserWheelCancel = (event: WheelEvent) => {
      const target = event.target;
      if (target instanceof Element && target.closest('[data-interactive-3d="true"]')) {
        return;
      }
      if (resumeTimeoutRef.current !== null) {
        window.clearTimeout(resumeTimeoutRef.current);
        resumeTimeoutRef.current = null;
      }
      setIsWaitingInitial(false);
      window.clearTimeout(autoTimer);
      if (isPlayingRef.current) {
        pause();
      }
    };

    const handleTouchStart = (event: TouchEvent) => {
      touchStartYRef.current = event.touches[0]?.clientY ?? null;
    };

    const handleTouchMoveCancel = (event: TouchEvent) => {
      const target = event.target;
      if (target instanceof Element && target.closest('[data-interactive-3d="true"]')) {
        return;
      }
      const startY = touchStartYRef.current;
      const currentY = event.touches[0]?.clientY;
      if (startY === null || currentY === undefined || Math.abs(currentY - startY) < 8) {
        // Ignore simple taps so tapping buttons like Save the Date never kills story playback
        return;
      }
      touchStartYRef.current = null;
      if (resumeTimeoutRef.current !== null) {
        window.clearTimeout(resumeTimeoutRef.current);
        resumeTimeoutRef.current = null;
      }
      setIsWaitingInitial(false);
      window.clearTimeout(autoTimer);
      if (isPlayingRef.current) {
        pause();
      }
    };

    const handleKeyNavCancel = (event: KeyboardEvent) => {
      if (
        event.key === 'PageDown' ||
        event.key === 'PageUp' ||
        event.key === 'ArrowDown' ||
        event.key === 'ArrowUp' ||
        event.key === ' '
      ) {
        const activeTag = document.activeElement?.tagName;
        if (activeTag === 'INPUT' || activeTag === 'TEXTAREA') return;
        if (resumeTimeoutRef.current !== null) {
          window.clearTimeout(resumeTimeoutRef.current);
          resumeTimeoutRef.current = null;
        }
        setIsWaitingInitial(false);
        window.clearTimeout(autoTimer);
        if (isPlayingRef.current) {
          pause();
        }
      }
    };

    const handlePassiveScroll = () => {
      const now = performance.now();
      if (!isPlayingRef.current && maxScrollRef.current > 0 && now - lastProgressUpdateRef.current >= 160) {
        lastProgressUpdateRef.current = now;
        setProgress(Math.min(1, window.scrollY / maxScrollRef.current));
      }
    };

    window.addEventListener('wheel', handleUserWheelCancel, { passive: true });
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMoveCancel, { passive: true });
    window.addEventListener('keydown', handleKeyNavCancel, { passive: true });
    window.addEventListener('scroll', handlePassiveScroll, { passive: true });
    window.addEventListener('resize', recomputeBounds, { passive: true });

    // Wait 5 seconds on home page so the guest can freely rotate & interact with the 3D couple dome
    setIsWaitingInitial(true);
    const autoTimer = window.setTimeout(() => {
      setIsWaitingInitial(false);
      startOrResume();
    }, 5000);

    return () => {
      window.clearTimeout(autoTimer);
      if (resumeTimeoutRef.current !== null) {
        window.clearTimeout(resumeTimeoutRef.current);
        resumeTimeoutRef.current = null;
      }
      stopRaf();
      resizeObserver.disconnect();
      mutationObserver.disconnect();
      window.removeEventListener('wheel', handleUserWheelCancel);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMoveCancel);
      window.removeEventListener('keydown', handleKeyNavCancel);
      window.removeEventListener('scroll', handlePassiveScroll);
      window.removeEventListener('resize', recomputeBounds);
    };
  }, [enabled, pause, recomputeBounds, startOrResume, stopRaf]);

  return useMemo(
    () => ({
      isPlaying,
      isComplete,
      isWaitingInitial,
      activeCheckpoint,
      progress,
      startOrResume,
      pause,
      restart,
      completeCheckpoint,
    }),
    [
      isPlaying,
      isComplete,
      isWaitingInitial,
      activeCheckpoint,
      progress,
      startOrResume,
      pause,
      restart,
      completeCheckpoint,
    ],
  );
}
