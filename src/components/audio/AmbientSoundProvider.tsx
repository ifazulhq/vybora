"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import {
  SOUND_OFF_CHIME_HZ,
  SOUND_ON_CHIME_HZ,
  VOXEL_CHORD_PROGRESSION,
  shouldDomMediaMuteAmbient,
  shouldMuteAmbientForMedia,
} from "@/lib/ambient-music-policy";

const STORAGE_KEY = "vybora:ambient-sound-volume";
const noopSubscribe = () => () => {};

function getWebAudioSupport(): boolean {
  return Boolean(
    window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext
  );
}

function getInitialVolume(): number {
  try {
    const storedVol = window.localStorage.getItem(STORAGE_KEY);
    if (storedVol === null) return 0.35;
    const parsed = Number.parseFloat(storedVol);
    return Number.isFinite(parsed) && parsed >= 0 && parsed <= 1 ? parsed : 0.35;
  } catch {
    return 0.35;
  }
}

interface AudioEngine {
  ctx: AudioContext;
  musicBus: GainNode;
  sfxBus: GainNode;
  delayInput: GainNode;
}

export interface AmbientSoundContextValue {
  enabled: boolean;
  isPlaying: boolean;
  mutedForMedia: boolean;
  activeMediaCount: number;
  volume: number;
  supported: boolean;
  toggleSound: () => Promise<void>;
  setVolume: (nextVolume: number) => void;
  setMediaAudioActive: (sourceId: string, active: boolean) => void;
}

const AmbientSoundContext = createContext<AmbientSoundContextValue | null>(null);

function hasElementLiveAudio(el: HTMLMediaElement): boolean {
  if (el.tagName.toUpperCase() === "AUDIO") return true;
  if ("srcObject" in el && el.srcObject && typeof MediaStream !== "undefined") {
    if (el.srcObject instanceof MediaStream) {
      return el.srcObject
        .getAudioTracks()
        .some((track) => track.enabled && track.readyState === "live");
    }
  }
  // File-backed <video> elements (src / currentSrc) may carry original audio.
  return Boolean(el.currentSrc || el.getAttribute("src"));
}

export function AmbientSoundProvider({ children }: { children: ReactNode }) {
  const supported = useSyncExternalStore(
    noopSubscribe,
    getWebAudioSupport,
    () => false
  );
  const storedVolume = useSyncExternalStore(
    noopSubscribe,
    getInitialVolume,
    () => 0.35
  );

  const [enabled, setEnabled] = useState(false);
  const [volumeOverride, setVolumeOverride] = useState<number | null>(null);
  const [activeSources, setActiveSources] = useState<ReadonlySet<string>>(
    () => new Set()
  );

  const volume = volumeOverride ?? storedVolume;
  const mutedForMedia = shouldMuteAmbientForMedia(enabled, activeSources.size);
  const isPlaying = enabled && !mutedForMedia;

  const engineRef = useRef<AudioEngine | null>(null);
  const timerRef = useRef<number | null>(null);
  const chordIdxRef = useRef(0);
  const isPlayingRef = useRef(false);
  const domSourceMapRef = useRef<WeakMap<HTMLMediaElement, string>>(new WeakMap());
  const domSeqRef = useRef(0);

  const ensureEngine = useCallback((): AudioEngine | null => {
    if (engineRef.current) return engineRef.current;

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;

    const ctx = new AudioCtx();

    // Dedicated music master gate (silences dry + echo tails instantly on video audio)
    const musicBus = ctx.createGain();
    musicBus.gain.value = 0;

    // Dedicated SFX bus for crisp UI toggle chimes
    const sfxBus = ctx.createGain();
    sfxBus.gain.value = 0.7;

    // Airy echo delay for nostalgic voxel ambience
    const delayInput = ctx.createGain();
    delayInput.gain.value = 0.28;

    const delayNode = ctx.createDelay(1.0);
    delayNode.delayTime.value = 0.42;

    const echoFilter = ctx.createBiquadFilter();
    echoFilter.type = "lowpass";
    echoFilter.frequency.value = 1350;

    const feedback = ctx.createGain();
    feedback.gain.value = 0.34;

    delayInput.connect(delayNode);
    delayNode.connect(echoFilter);
    echoFilter.connect(feedback);
    feedback.connect(delayNode);
    // Route echo tail INTO musicBus so muting musicBus kills reverb immediately too
    echoFilter.connect(musicBus);

    musicBus.connect(ctx.destination);
    sfxBus.connect(ctx.destination);

    const engine: AudioEngine = { ctx, musicBus, sfxBus, delayInput };
    engineRef.current = engine;
    return engine;
  }, []);

  /**
   * Play tactile voxel toggle chimes (100% original procedural synthesis).
   */
  const playToggleChime = useCallback(
    (engine: AudioEngine, direction: "on" | "off", currentVolume: number) => {
      const { ctx, sfxBus } = engine;
      const now = ctx.currentTime;
      const level = Math.max(0.08, Math.min(1, currentVolume)) * 0.24;

      if (direction === "on") {
        // Soft woody block pop transient
        const popOsc = ctx.createOscillator();
        const popGain = ctx.createGain();
        popOsc.type = "triangle";
        popOsc.frequency.setValueAtTime(190, now);
        popOsc.frequency.exponentialRampToValueAtTime(340, now + 0.045);
        popGain.gain.setValueAtTime(level * 0.75, now);
        popGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);
        popOsc.connect(popGain);
        popGain.connect(sfxBus);
        popOsc.start(now);
        popOsc.stop(now + 0.09);

        // Ascending pentatonic sparkle chime (like discovering a glowing portal block)
        SOUND_ON_CHIME_HZ.forEach((freq, idx) => {
          const start = now + 0.03 + idx * 0.068;
          const osc = ctx.createOscillator();
          const harmonic = ctx.createOscillator();
          const noteGain = ctx.createGain();

          osc.type = "triangle";
          osc.frequency.setValueAtTime(freq, start);
          harmonic.type = "sine";
          harmonic.frequency.setValueAtTime(freq * 2, start);

          const hGain = ctx.createGain();
          hGain.gain.value = 0.16;

          noteGain.gain.setValueAtTime(0.0001, start);
          noteGain.gain.linearRampToValueAtTime(
            level * (idx === SOUND_ON_CHIME_HZ.length - 1 ? 0.95 : 0.75),
            start + 0.014
          );
          noteGain.gain.exponentialRampToValueAtTime(0.0001, start + 0.52);

          osc.connect(noteGain);
          harmonic.connect(hGain);
          hGain.connect(noteGain);
          noteGain.connect(sfxBus);

          osc.start(start);
          harmonic.start(start);
          osc.stop(start + 0.55);
          harmonic.stop(start + 0.55);
        });
      } else {
        // Gentle descending wooden marimba drop on turn-off
        SOUND_OFF_CHIME_HZ.forEach((freq, idx) => {
          const start = now + idx * 0.075;
          const osc = ctx.createOscillator();
          const noteGain = ctx.createGain();

          osc.type = "sine";
          osc.frequency.setValueAtTime(freq * 1.04, start);
          osc.frequency.exponentialRampToValueAtTime(freq * 0.94, start + 0.16);

          noteGain.gain.setValueAtTime(0.0001, start);
          noteGain.gain.linearRampToValueAtTime(level * 0.7, start + 0.012);
          noteGain.gain.exponentialRampToValueAtTime(0.0001, start + 0.22);

          osc.connect(noteGain);
          noteGain.connect(sfxBus);
          osc.start(start);
          osc.stop(start + 0.24);
        });
      }
    },
    []
  );

  /**
   * Play a single cozy felt-piano / kalimba note into both dry music bus and echo delay.
   */
  const playFeltNote = useCallback(
    (engine: AudioEngine, freq: number, delaySec: number, durationSec: number, amp: number) => {
      const { ctx, musicBus, delayInput } = engine;
      const start = ctx.currentTime + delaySec;

      const osc = ctx.createOscillator();
      const overtone = ctx.createOscillator();
      const noteGain = ctx.createGain();
      const overGain = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, start);
      overtone.type = "triangle";
      overtone.frequency.setValueAtTime(freq * 2, start);

      overGain.gain.value = 0.08;
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(1650, start);
      filter.frequency.exponentialRampToValueAtTime(520, start + durationSec);

      noteGain.gain.setValueAtTime(0.0001, start);
      noteGain.gain.linearRampToValueAtTime(amp, start + 0.045);
      noteGain.gain.exponentialRampToValueAtTime(0.0001, start + durationSec);

      osc.connect(filter);
      overtone.connect(overGain);
      overGain.connect(filter);
      filter.connect(noteGain);

      noteGain.connect(delayInput);
      // Connect note dry path through a soft warm low-pass before musicBus
      const dryFilter = ctx.createBiquadFilter();
      dryFilter.type = "lowpass";
      dryFilter.frequency.value = 2600;
      noteGain.connect(dryFilter);
      dryFilter.connect(musicBus);

      osc.start(start);
      overtone.start(start);
      osc.stop(start + durationSec + 0.05);
      overtone.stop(start + durationSec + 0.05);
    },
    []
  );

  const stopScheduler = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const scheduleNextPhrase = useCallback(
    function runPhrase() {
      stopScheduler();
      if (!isPlayingRef.current) return;
      const engine = engineRef.current;
      if (!engine || engine.ctx.state !== "running") return;

      const chord = VOXEL_CHORD_PROGRESSION[chordIdxRef.current % VOXEL_CHORD_PROGRESSION.length];
      chordIdxRef.current += 1;
      if (!chord) return;

      // Soft warm breathing chord pad
      chord.pad.forEach((freq, idx) => {
        playFeltNote(engine, freq, idx * 0.09, 4.4, idx === 0 ? 0.14 : 0.085);
      });

      // Sparse nostalgic kalimba / felt piano melody notes (organic timing)
      const baseOffsets = [0.25, 1.05, 1.9, 2.85];
      chord.arpeggio.forEach((freq, idx) => {
        const jitter = ((chordIdxRef.current * 17 + idx * 13) % 7) * 0.04;
        const octaveShift = (chordIdxRef.current + idx) % 5 === 0 ? 2 : 1;
        playFeltNote(
          engine,
          freq * octaveShift,
          (baseOffsets[idx] ?? idx * 0.8) + jitter,
          2.1,
          octaveShift === 2 ? 0.095 : 0.13
        );
      });

      timerRef.current = window.setTimeout(runPhrase, 3900);
    },
    [playFeltNote, stopScheduler]
  );

  const setMediaAudioActive = useCallback((sourceId: string, active: boolean) => {
    setActiveSources((prev) => {
      const has = prev.has(sourceId);
      if (has === active) return prev;
      const next = new Set(prev);
      if (active) next.add(sourceId);
      else next.delete(sourceId);
      return next;
    });
  }, []);

  // Synchronize Web Audio musicBus gain & phrase scheduler with isPlaying / volume
  useEffect(() => {
    isPlayingRef.current = isPlaying;
    const engine = engineRef.current;
    if (!engine) {
      if (!isPlaying) stopScheduler();
      return;
    }

    const now = engine.ctx.currentTime;
    engine.musicBus.gain.cancelScheduledValues(now);

    if (isPlaying) {
      if (engine.ctx.state === "suspended") {
        void engine.ctx.resume();
      }
      engine.musicBus.gain.setTargetAtTime(volume * 0.65, now, 0.25);
      if (timerRef.current === null) {
        scheduleNextPhrase();
      }
    } else {
      // Fast fade-out when auto-muted for video sound or toggled off
      stopScheduler();
      engine.musicBus.gain.setTargetAtTime(0, now, mutedForMedia ? 0.06 : 0.14);
    }
  }, [isPlaying, mutedForMedia, scheduleNextPhrase, stopScheduler, volume]);

  // Global listener catch-all for any native HTML <audio> / <video> playing sound
  useEffect(() => {
    const getOrAssignId = (el: HTMLMediaElement): string => {
      let id = domSourceMapRef.current.get(el);
      if (!id) {
        domSeqRef.current += 1;
        id = `dom-media-${domSeqRef.current}`;
        domSourceMapRef.current.set(el, id);
      }
      return id;
    };

    const syncElement = (target: EventTarget | null) => {
      if (!(target instanceof HTMLMediaElement)) return;
      const id = getOrAssignId(target);
      const active = shouldDomMediaMuteAmbient({
        tagName: target.tagName,
        paused: target.paused,
        ended: target.ended,
        muted: target.muted,
        volume: target.volume,
        hasLiveAudioTrack: hasElementLiveAudio(target),
      });
      setMediaAudioActive(id, active);
    };

    const clearElement = (target: EventTarget | null) => {
      if (!(target instanceof HTMLMediaElement)) return;
      const id = domSourceMapRef.current.get(target);
      if (id) setMediaAudioActive(id, false);
    };

    const onPlayOrVolume = (e: Event) => syncElement(e.target);
    const onStop = (e: Event) => clearElement(e.target);

    document.addEventListener("play", onPlayOrVolume, true);
    document.addEventListener("playing", onPlayOrVolume, true);
    document.addEventListener("volumechange", onPlayOrVolume, true);
    document.addEventListener("pause", onStop, true);
    document.addEventListener("ended", onStop, true);
    document.addEventListener("emptied", onStop, true);

    return () => {
      document.removeEventListener("play", onPlayOrVolume, true);
      document.removeEventListener("playing", onPlayOrVolume, true);
      document.removeEventListener("volumechange", onPlayOrVolume, true);
      document.removeEventListener("pause", onStop, true);
      document.removeEventListener("ended", onStop, true);
      document.removeEventListener("emptied", onStop, true);
    };
  }, [setMediaAudioActive]);

  // Cleanup AudioContext on unmount
  useEffect(() => {
    return () => {
      stopScheduler();
      if (engineRef.current) {
        void engineRef.current.ctx.close();
        engineRef.current = null;
      }
    };
  }, [stopScheduler]);

  const toggleSound = useCallback(async () => {
    if (!supported) return;
    const engine = ensureEngine();
    if (!engine) return;

    if (engine.ctx.state === "suspended") {
      await engine.ctx.resume();
    }

    if (!enabled) {
      playToggleChime(engine, "on", volume);
      setEnabled(true);
    } else {
      playToggleChime(engine, "off", volume);
      stopScheduler();
      const now = engine.ctx.currentTime;
      engine.musicBus.gain.cancelScheduledValues(now);
      engine.musicBus.gain.setTargetAtTime(0, now, 0.12);
      setEnabled(false);
    }
  }, [enabled, ensureEngine, playToggleChime, stopScheduler, supported, volume]);

  const setVolume = useCallback((nextVolume: number) => {
    const clamped = Math.min(1, Math.max(0, nextVolume));
    setVolumeOverride(clamped);
    try {
      window.localStorage.setItem(STORAGE_KEY, String(clamped));
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }, []);

  const value = useMemo<AmbientSoundContextValue>(
    () => ({
      enabled,
      isPlaying,
      mutedForMedia,
      activeMediaCount: activeSources.size,
      volume,
      supported,
      toggleSound,
      setVolume,
      setMediaAudioActive,
    }),
    [
      activeSources.size,
      enabled,
      isPlaying,
      mutedForMedia,
      setMediaAudioActive,
      setVolume,
      supported,
      toggleSound,
      volume,
    ]
  );

  return (
    <AmbientSoundContext.Provider value={value}>
      {children}
    </AmbientSoundContext.Provider>
  );
}

export function useAmbientSoundContext(): AmbientSoundContextValue {
  const ctx = useContext(AmbientSoundContext);
  if (!ctx) {
    throw new Error("useAmbientSound must be used inside <AmbientSoundProvider>.");
  }
  return ctx;
}
