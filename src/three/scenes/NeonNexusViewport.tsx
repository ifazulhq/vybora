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

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

const noopSubscribe = () => () => {};

function getWebGLSnapshot(): boolean | null {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl2") || canvas.getContext("webgl"))
    );
  } catch {
    return false;
  }
}

interface NeonNexusViewportProps {
  reducedMotion: boolean;
  viewMode?: "isometric" | "flat";
}

export function NeonNexusViewport({
  reducedMotion,
  viewMode = "isometric",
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
        viewMode={viewMode}
        onContextLost={() => setContextLost(true)}
      />
    </SceneErrorBoundary>
  );
}
