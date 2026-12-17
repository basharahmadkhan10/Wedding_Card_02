import { useCallback, useEffect, useRef, useState } from 'react';
import { WALIMA_CONFIG } from '../config/walima';

interface ExtendedAudioElement extends HTMLAudioElement {
  mozPreservesPitch?: boolean;
  webkitPreservesPitch?: boolean;
}

/**
 * Builds a 1.6s hall reverb impulse response with 25ms fade-in ramp
 * and one-pole low-pass smoothing to eliminate metallic white-noise buzz.
 */
function createWarmHallImpulse(ctx: AudioContext): AudioBuffer {
  const durationSec = 1.6;
  const sampleRate = ctx.sampleRate;
  const length = Math.floor(sampleRate * durationSec);
  const impulse = ctx.createBuffer(2, length, sampleRate);
  const fadeSamples = Math.floor(sampleRate * 0.025);

  for (let ch = 0; ch < 2; ch += 1) {
    const channelData = impulse.getChannelData(ch);
    let prev = 0;
    const smoothingAlpha = 0.24;

    for (let i = 0; i < length; i += 1) {
      const white = Math.random() * 2 - 1;
      // One-pole low-pass smoothing to tame high-frequency grain
      prev = prev + smoothingAlpha * (white - prev);
      const decay = Math.pow(1 - i / length, 2.6);
      const fadeIn = i < fadeSamples ? i / fadeSamples : 1;
      channelData[i] = prev * decay * fadeIn;
    }
  }
  return impulse;
}

export interface NasheedAudioState {
  isPlaying: boolean;
  isAmbientFallback: boolean;
  startAudio: () => Promise<void>;
  toggleAudio: () => Promise<void>;
}

/**
 * Streaming Web Audio Nasheed engine engineered for low bandwidth and clean mobile speakers:
 * - Lazy HTTP range streaming (preload="metadata") created only on first tap
 * - Slowed + warm hall reverb (0.9x speed, preservesPitch=false)
 * - 85Hz highpass + -2.5dB lowshelf at 160Hz + band-limited Convolver + DynamicsCompressor
 * - Graceful ambient chimes fallback if MP3 is missing or playback is restricted
 */
export function useNasheedAudio(): NasheedAudioState {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isAmbientFallback, setIsAmbientFallback] = useState(false);

  const audioRef = useRef<ExtendedAudioElement | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const graphConnectedRef = useRef(false);
  const chimeTimerRef = useRef<number | null>(null);
  const playingRef = useRef(false);

  const stopAmbientChimes = useCallback(() => {
    if (chimeTimerRef.current !== null) {
      window.clearInterval(chimeTimerRef.current);
      chimeTimerRef.current = null;
    }
  }, []);

  const playSingleChime = useCallback((ctx: AudioContext, destination: AudioNode, freq: number) => {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const harm = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    harm.type = 'triangle';
    harm.frequency.setValueAtTime(freq * 2, now);

    const harmGain = ctx.createGain();
    harmGain.gain.setValueAtTime(0.14, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.16, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.8);

    osc.connect(gain);
    harm.connect(harmGain);
    harmGain.connect(gain);
    gain.connect(destination);

    osc.start(now);
    harm.start(now);
    osc.stop(now + 2.9);
    harm.stop(now + 2.9);
  }, []);

  const startAmbientChimes = useCallback(() => {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    if (!ctxRef.current) {
      ctxRef.current = new AudioCtx();
    }
    const ctx = ctxRef.current;
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }

    if (!masterGainRef.current) {
      const master = ctx.createGain();
      master.gain.value = 0.45;
      master.connect(ctx.destination);
      masterGainRef.current = master;
    }

    stopAmbientChimes();
    setIsAmbientFallback(true);

    // Warm D Hijaz / golden chime notes
    const notes = [293.66, 311.13, 369.99, 440.0, 466.16, 587.33];
    let step = 0;

    const trigger = () => {
      if (!playingRef.current || !ctxRef.current || !masterGainRef.current) return;
      const note = notes[step % notes.length];
      playSingleChime(ctxRef.current, masterGainRef.current, note);
      step += 1;
    };

    trigger();
    chimeTimerRef.current = window.setInterval(trigger, 2100);
  }, [playSingleChime, stopAmbientChimes]);

  const ensureWebAudioGraph = useCallback((audio: ExtendedAudioElement) => {
    if (graphConnectedRef.current) return;

    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = ctxRef.current ?? new AudioCtx();
    ctxRef.current = ctx;

    const source = ctx.createMediaElementSource(audio);

    // 1. Sub-bass & low-shelf control so 0.9x pitch-down never rattles phone speakers
    const subBassCut = ctx.createBiquadFilter();
    subBassCut.type = 'highpass';
    subBassCut.frequency.value = 85;
    subBassCut.Q.value = 0.707;

    const lowShelf = ctx.createBiquadFilter();
    lowShelf.type = 'lowshelf';
    lowShelf.frequency.value = 160;
    lowShelf.gain.value = -2.5;

    // 2. Dry + Wet Hall Reverb split
    const dryGain = ctx.createGain();
    dryGain.gain.value = 0.7;

    const wetHighPass = ctx.createBiquadFilter();
    wetHighPass.type = 'highpass';
    wetHighPass.frequency.value = 220;

    const convolver = ctx.createConvolver();
    convolver.buffer = createWarmHallImpulse(ctx);

    const wetLowPass = ctx.createBiquadFilter();
    wetLowPass.type = 'lowpass';
    wetLowPass.frequency.value = 2200;

    const wetGain = ctx.createGain();
    wetGain.gain.value = 0.18;

    // 3. Safety limiter compressor + master gain
    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -14;
    compressor.knee.value = 18;
    compressor.ratio.value = 6;
    compressor.attack.value = 0.005;
    compressor.release.value = 0.18;

    const masterGain = ctx.createGain();
    masterGain.gain.value = 0.72;
    masterGainRef.current = masterGain;

    source.connect(subBassCut);
    subBassCut.connect(lowShelf);

    lowShelf.connect(dryGain);
    dryGain.connect(compressor);

    lowShelf.connect(wetHighPass);
    wetHighPass.connect(convolver);
    convolver.connect(wetLowPass);
    wetLowPass.connect(wetGain);
    wetGain.connect(compressor);

    compressor.connect(masterGain);
    masterGain.connect(ctx.destination);

    graphConnectedRef.current = true;
  }, []);

  const startAudio = useCallback(async () => {
    playingRef.current = true;
    setIsPlaying(true);

    try {
      if (!audioRef.current) {
        const audio = new Audio(WALIMA_CONFIG.nasheedAudioPath) as ExtendedAudioElement;
        audio.preload = 'metadata';
        audio.loop = true;
        audio.crossOrigin = 'anonymous';
        audio.playbackRate = 0.9;
        audio.preservesPitch = false;
        audio.mozPreservesPitch = false;
        audio.webkitPreservesPitch = false;

        audio.addEventListener('error', () => {
          if (playingRef.current) {
            startAmbientChimes();
          }
        });

        audioRef.current = audio;
      }

      const audio = audioRef.current;
      audio.playbackRate = 0.9;
      audio.preservesPitch = false;
      audio.mozPreservesPitch = false;
      audio.webkitPreservesPitch = false;

      ensureWebAudioGraph(audio);

      if (ctxRef.current && ctxRef.current.state === 'suspended') {
        await ctxRef.current.resume();
      }

      await audio.play();
      setIsAmbientFallback(false);
      stopAmbientChimes();
    } catch {
      if (playingRef.current) {
        startAmbientChimes();
      }
    }
  }, [ensureWebAudioGraph, startAmbientChimes, stopAmbientChimes]);

  const pauseAudio = useCallback(() => {
    playingRef.current = false;
    setIsPlaying(false);
    stopAmbientChimes();
    if (audioRef.current && !audioRef.current.paused) {
      audioRef.current.pause();
    }
  }, [stopAmbientChimes]);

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
      stopAmbientChimes();
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = '';
        audioRef.current = null;
      }
      if (ctxRef.current) {
        void ctxRef.current.close().catch(() => {});
        ctxRef.current = null;
      }
    };
  }, [stopAmbientChimes]);

  return {
    isPlaying,
    isAmbientFallback,
    startAudio,
    toggleAudio,
  };
}
