"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";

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
  const storedVol = window.localStorage.getItem(STORAGE_KEY);
  if (storedVol === null) return 0.2;
  const parsed = Number.parseFloat(storedVol);
  return Number.isFinite(parsed) && parsed >= 0 && parsed <= 1 ? parsed : 0.2;
}

/**
 * Optional, user-initiated ambient synth pad using the Web Audio API.
 * Never autoplays before an explicit user gesture.
 */
export function useAmbientSound() {
  const supported = useSyncExternalStore(
    noopSubscribe,
    getWebAudioSupport,
    () => false
  );
  const storedVolume = useSyncExternalStore(
    noopSubscribe,
    getInitialVolume,
    () => 0.2
  );

  const [enabled, setEnabled] = useState(false);
  const [volumeOverride, setVolumeOverride] = useState<number | null>(null);
  const volume = volumeOverride ?? storedVolume;

  const ctxRef = useRef<AudioContext | null>(null);
  const gainRef = useRef<GainNode | null>(null);

  useEffect(() => {
    return () => {
      if (ctxRef.current) {
        void ctxRef.current.close();
        ctxRef.current = null;
        gainRef.current = null;
      }
    };
  }, []);

  const ensureGraph = useCallback(() => {
    if (ctxRef.current && gainRef.current) {
      return { ctx: ctxRef.current, gain: gainRef.current };
    }
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;

    const ctx = new AudioCtx();
    const masterGain = ctx.createGain();
    masterGain.gain.value = 0;

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 340;
    filter.Q.value = 1.1;

    // Gentle fifth-interval ambient chord (very quiet, non-startling)
    const freqs = [110, 164.81, 220];
    freqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx === 1 ? "triangle" : "sine";
      osc.frequency.value = freq;
      osc.detune.value = idx === 2 ? 4 : -2;

      const oscGain = ctx.createGain();
      oscGain.gain.value = idx === 0 ? 0.16 : 0.08;
      osc.connect(oscGain);
      oscGain.connect(filter);
      osc.start();
    });

    filter.connect(masterGain);
    masterGain.connect(ctx.destination);

    ctxRef.current = ctx;
    gainRef.current = masterGain;
    return { ctx, gain: masterGain };
  }, []);

  const toggleSound = useCallback(async () => {
    if (!supported) return;
    const graph = ensureGraph();
    if (!graph) return;

    if (!enabled) {
      if (graph.ctx.state === "suspended") {
        await graph.ctx.resume();
      }
      const now = graph.ctx.currentTime;
      graph.gain.gain.cancelScheduledValues(now);
      graph.gain.gain.setTargetAtTime(volume * 0.25, now, 0.35);
      setEnabled(true);
    } else {
      const now = graph.ctx.currentTime;
      graph.gain.gain.cancelScheduledValues(now);
      graph.gain.gain.setTargetAtTime(0, now, 0.2);
      setEnabled(false);
    }
  }, [enabled, ensureGraph, supported, volume]);

  const setVolume = useCallback(
    (nextVolume: number) => {
      const clamped = Math.min(1, Math.max(0, nextVolume));
      setVolumeOverride(clamped);
      window.localStorage.setItem(STORAGE_KEY, String(clamped));
      if (enabled && ctxRef.current && gainRef.current) {
        gainRef.current.gain.setTargetAtTime(
          clamped * 0.25,
          ctxRef.current.currentTime,
          0.12
        );
      }
    },
    [enabled]
  );

  return { enabled, volume, supported, toggleSound, setVolume };
}
