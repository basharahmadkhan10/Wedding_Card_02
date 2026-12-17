import { useCallback, useEffect, useRef, useState } from 'react';
import { WALIMA_CONFIG } from '../config/walima';

export interface NasheedAudioState {
  isPlaying: boolean;
  isAmbientFallback: boolean;
  startAudio: () => Promise<void>;
  toggleAudio: () => Promise<void>;
}

/**
 * Pure native HTML5 streaming audio player using the original unmodified Nasheed MP3
 * (`playbackRate = 1`, zero Web Audio DSP/convolver/filters so playback stays crystal clear).
 */
export function useNasheedAudio(): NasheedAudioState {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isAmbientFallback, setIsAmbientFallback] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const playingRef = useRef(false);

  const startAudio = useCallback(async () => {
    playingRef.current = true;
    setIsPlaying(true);

    try {
      if (!audioRef.current) {
        const audio = new Audio(WALIMA_CONFIG.nasheedAudioPath);
        audio.preload = 'metadata';
        audio.loop = true;
        audio.volume = 0.85;

        audio.addEventListener('error', () => {
          if (playingRef.current) {
            playingRef.current = false;
            setIsPlaying(false);
            setIsAmbientFallback(false);
          }
        });

        audioRef.current = audio;
      }

      const audio = audioRef.current;
      audio.playbackRate = 1;
      audio.volume = 0.85;
      await audio.play();
      setIsAmbientFallback(false);
    } catch {
      playingRef.current = false;
      setIsPlaying(false);
    }
  }, []);

  const pauseAudio = useCallback(() => {
    playingRef.current = false;
    setIsPlaying(false);
    if (audioRef.current && !audioRef.current.paused) {
      audioRef.current.pause();
    }
  }, []);

  const toggleAudio = useCallback(async () => {
    if (playingRef.current) {
      pauseAudio();
    } else {
      await startAudio();
    }
  }, [pauseAudio, startAudio]);

  useEffect(() => {
    return () => {
      playingRef.current = false;
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = '';
        audioRef.current = null;
      }
    };
  }, []);

  return {
    isPlaying,
    isAmbientFallback,
    startAudio,
    toggleAudio,
  };
}
