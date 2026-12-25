"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";

const STORAGE_KEY = "vybora:reduced-motion";
const OVERRIDE_EVENT = "vybora:reduced-motion-change";

function subscribeSystemReducedMotion(callback: () => void) {
  const media = window.matchMedia("(prefers-reduced-motion: reduce)");
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}

function getSystemReducedMotionSnapshot() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function subscribeUserOverride(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(OVERRIDE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(OVERRIDE_EVENT, callback);
  };
}

function getUserOverrideSnapshot(): boolean | null {
  const stored = window.localStorage.getItem(STORAGE_KEY);
  if (stored === "true") return true;
  if (stored === "false") return false;
  return null;
}

export function useMotionPreference() {
  const systemPrefersReduced = useSyncExternalStore(
    subscribeSystemReducedMotion,
    getSystemReducedMotionSnapshot,
    () => false
  );

  const userOverride = useSyncExternalStore(
    subscribeUserOverride,
    getUserOverrideSnapshot,
    () => null
  );

  const [, forceTick] = useState(0);
  const reducedMotion = userOverride ?? systemPrefersReduced;

  useEffect(() => {
    document.documentElement.dataset.reducedMotion = reducedMotion
      ? "true"
      : "false";
  }, [reducedMotion]);

  const toggleReducedMotion = useCallback(() => {
    const next = !reducedMotion;
    window.localStorage.setItem(STORAGE_KEY, String(next));
    window.dispatchEvent(new Event(OVERRIDE_EVENT));
    forceTick((n) => n + 1);
  }, [reducedMotion]);

  return {
    reducedMotion,
    systemPrefersReduced,
    toggleReducedMotion,
  };
}
