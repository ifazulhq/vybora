"use client";

import dynamic from "next/dynamic";
import { Component, type ReactNode, useState, useSyncExternalStore } from "react";
import { VirtualCinemaFallback } from "@/three/fallbacks/VirtualCinemaFallback";

const LazyVirtualCinemaScene = dynamic(
  () => import("@/three/scenes/VirtualCinemaScene"),
  {
    ssr: false,
    loading: () => <VirtualCinemaFallback participantCount={1} reason="loading" />,
  }
);

class CinemaErrorBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

const noopSubscribe = () => () => {};
let cachedCinemaWebGL: boolean | null = null;

function getWebGLSnapshot(): boolean | null {
  if (typeof window === "undefined") return null;
  if (cachedCinemaWebGL !== null) return cachedCinemaWebGL;

  try {
    const canvas = document.createElement("canvas");
    const gl =
      canvas.getContext("webgl2", { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext("webgl", { failIfMajorPerformanceCaveat: false });
    cachedCinemaWebGL = Boolean(gl);
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
  } catch {
    cachedCinemaWebGL = false;
  }

  return cachedCinemaWebGL;
}

export function VirtualCinemaBackdrop({
  participantCount,
  reducedMotion,
}: {
  participantCount: number;
  reducedMotion: boolean;
}) {
  const webglReady = useSyncExternalStore(
    noopSubscribe,
    getWebGLSnapshot,
    () => null
  );
  const [contextLost, setContextLost] = useState(false);

  if (reducedMotion) {
    return (
      <VirtualCinemaFallback
        participantCount={participantCount}
        reason="reduced-motion"
      />
    );
  }

  if (webglReady === false || contextLost) {
    return (
      <VirtualCinemaFallback
        participantCount={participantCount}
        reason="webgl-unavailable"
      />
    );
  }

  if (webglReady === null) {
    return (
      <VirtualCinemaFallback
        participantCount={participantCount}
        reason="loading"
      />
    );
  }

  return (
    <CinemaErrorBoundary
      fallback={
        <VirtualCinemaFallback
          participantCount={participantCount}
          reason="webgl-unavailable"
        />
      }
    >
      <LazyVirtualCinemaScene
        participantCount={participantCount}
        onContextLost={() => setContextLost(true)}
      />
    </CinemaErrorBoundary>
  );
}
