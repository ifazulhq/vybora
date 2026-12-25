"use client";

import dynamic from "next/dynamic";
import { Component, type ReactNode, useState, useSyncExternalStore } from "react";
import { NeonNexusFallback } from "@/three/fallbacks/NeonNexusFallback";

const LazyNeonNexusScene = dynamic(
  () => import("@/three/scenes/NeonNexusScene"),
  {
    ssr: false,
    loading: () => <NeonNexusFallback reason="loading" />,
  }
);

class SceneErrorBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    console.error("NeonNexus 3D scene error:", error);
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

const noopSubscribe = () => () => {};

/**
 * Probes WebGL support ONCE and immediately releases the probe context so
 * React Strict Mode / re-renders never exhaust the browser's WebGL context limit.
 */
let cachedWebGLSupport: boolean | null = null;

function getWebGLSnapshot(): boolean | null {
  if (typeof window === "undefined") return null;
  if (cachedWebGLSupport !== null) return cachedWebGLSupport;

  try {
    const canvas = document.createElement("canvas");
    const gl =
      canvas.getContext("webgl2", { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext("webgl", { failIfMajorPerformanceCaveat: false });
    cachedWebGLSupport = Boolean(gl);
    const loseExt = gl?.getExtension("WEBGL_lose_context");
    loseExt?.loseContext();
  } catch {
    cachedWebGLSupport = false;
  }

  return cachedWebGLSupport;
}

interface NeonNexusViewportProps {
  reducedMotion: boolean;
  entered: boolean;
  isHoveringEnter: boolean;
  viewMode: "isometric" | "flat";
}

export function NeonNexusViewport({
  reducedMotion,
  entered,
  isHoveringEnter,
  viewMode,
}: NeonNexusViewportProps) {
  const webglReady = useSyncExternalStore(
    noopSubscribe,
    getWebGLSnapshot,
    () => null
  );
  const [contextLost, setContextLost] = useState(false);

  if (reducedMotion) {
    return <NeonNexusFallback reason="reduced-motion" />;
  }

  if (webglReady === false || contextLost) {
    return <NeonNexusFallback reason="webgl-unavailable" />;
  }

  if (webglReady === null) {
    return <NeonNexusFallback reason="loading" />;
  }

  return (
    <SceneErrorBoundary fallback={<NeonNexusFallback reason="webgl-unavailable" />}>
      <LazyNeonNexusScene
        entered={entered}
        isHoveringEnter={isHoveringEnter}
        viewMode={viewMode}
        onContextLost={() => setContextLost(true)}
      />
    </SceneErrorBoundary>
  );
}
