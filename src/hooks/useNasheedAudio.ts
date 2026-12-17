import { useCallback, useEffect, useRef, useState } from 'react';
import { WALIMA_CONFIG } from '../config/walima';

interface ExtendedAudioElement extends HTMLAudioElement {
  mozPreservesPitch?: boolean;
  webkitPreservesPitch?: boolean;
}

const TARGET_MASTER_GAIN = 0.68;

/**
 * Builds a silky 1.5s hall reverb impulse response with 35ms onset fade-in,
 * 25ms tail fade-out, and 2-pass one-pole low-pass smoothing + explicit peak cap
 * (paired with `convolver.normalize = false` to eliminate harsh gain boosts & buzz).
 */
function createWarmHallImpulse(ctx: AudioContext): AudioBuffer {
  const durationSec = 1.5;
  const sampleRate = ctx.sampleRate;
  const length = Math.floor(sampleRate * durationSec);
  const impulse = ctx.createBuffer(2, length, sampleRate);
  const fadeInSamples = Math.max(1, Math.floor(sampleRate * 0.035));
  const fadeOutSamples = Math.max(1, Math.floor(sampleRate * 0.025));

  for (let ch = 0; ch < 2; ch += 1) {
    const channelData = impulse.getChannelData(ch);
    let lp1 = 0;
    let lp2 = 0;
    let maxAbs = 0;

    for (let i = 0; i < length; i += 1) {
      const white = Math.random() * 2 - 1;
      lp1 = lp1 * 0.68 + white * 0.32;
      lp2 = lp2 * 0.68 + lp1 * 0.32;

      const decay = Math.pow(1 - i / length, 3.0);
      const fadeIn = i < fadeInSamples ? i / fadeInSamples : 1;
      const tailRemain = length - 1 - i;
      const fadeOut = tailRemain < fadeOutSamples ? tailRemain / fadeOutSamples : 1;
      const val = lp2 * decay * fadeIn * fadeOut;
      channelData[i] = val;
      const absVal = Math.abs(val);
      if (absVal > maxAbs) maxAbs = absVal;
    }

    // Explicit gentle peak cap (avoids Convolver auto-normalize boosting grain/buzz)
    if (maxAbs > 0) {
      const norm = 0.24 / maxAbs;
      for (let i = 0; i < length; i += 1) {
        channelData[i] *= norm;
      }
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

    // 1. Sub-bass & high-frequency fizz softening so 0.9x playback sounds silky on mobile speakers
    const subBassCut = ctx.createBiquadFilter();
    subBassCut.type = 'highpass';
    subBassCut.frequency.value = 95;
    subBassCut.Q.value = 0.707;

    const lowShelf = ctx.createBiquadFilter();
    lowShelf.type = 'lowshelf';
    lowShelf.frequency.value = 170;
    lowShelf.gain.value = -3.0;

    const highWarmSmooth = ctx.createBiquadFilter();
    highWarmSmooth.type = 'lowpass';
    highWarmSmooth.frequency.value = 8500;
    highWarmSmooth.Q.value = 0.5;

    // 2. Dry + Wet Hall Reverb split (normalize=false avoids hidden +12dB convolver boost)
    const dryGain = ctx.createGain();
    dryGain.gain.value = 0.62;

    const wetHighPass = ctx.createBiquadFilter();
    wetHighPass.type = 'highpass';
    wetHighPass.frequency.value = 260;

    const convolver = ctx.createConvolver();
    convolver.normalize = false;
    convolver.buffer = createWarmHallImpulse(ctx);

    const wetLowPass = ctx.createBiquadFilter();
    wetLowPass.type = 'lowpass';
    wetLowPass.frequency.value = 1900;

    const wetGain = ctx.createGain();
    wetGain.gain.value = 0.14;

    // 3. Gentle mastering safety limiter + smooth master gain
    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -10;
    compressor.knee.value = 24;
    compressor.ratio.value = 2.5;
    compressor.attack.value = 0.02;
    compressor.release.value = 0.25;

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);
    masterGainRef.current = masterGain;

    source.connect(subBassCut);
    subBassCut.connect(lowShelf);
    lowShelf.connect(highWarmSmooth);

    highWarmSmooth.connect(dryGain);
    dryGain.connect(compressor);

    highWarmSmooth.connect(wetHighPass);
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

      if (ctxRef.current) {
        if (ctxRef.current.state === 'suspended') {
          await ctxRef.current.resume();
        }
        if (masterGainRef.current) {
          const now = ctxRef.current.currentTime;
          masterGainRef.current.gain.cancelScheduledValues(now);
          masterGainRef.current.gain.setValueAtTime(0.0001, now);
          masterGainRef.current.gain.exponentialRampToValueAtTime(TARGET_MASTER_GAIN, now + 1.35);
        }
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
