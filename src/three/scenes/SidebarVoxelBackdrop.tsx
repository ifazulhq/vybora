"use client";

import dynamic from "next/dynamic";
import { Component, type ReactNode, useState, useSyncExternalStore } from "react";
import { useMotionPreference } from "@/hooks/useMotionPreference";

const LazySidebarVoxelScene = dynamic(
  () => import("@/three/scenes/SidebarVoxelScene"),
  { ssr: false }
);

class SidebarSceneErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    return this.state.hasError ? null : this.props.children;
  }
}

const noopSubscribe = () => () => {};
let cachedSidebarWebGL: boolean | null = null;

function getSidebarWebGLSnapshot(): boolean | null {
  if (typeof window === "undefined") return null;
  if (cachedSidebarWebGL !== null) return cachedSidebarWebGL;

  try {
    const canvas = document.createElement("canvas");
    const gl =
      canvas.getContext("webgl2", { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext("webgl", { failIfMajorPerformanceCaveat: false });
    cachedSidebarWebGL = Boolean(gl);
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
  } catch {
    cachedSidebarWebGL = false;
  }

  return cachedSidebarWebGL;
}

/**
 * Dedicated deep indigo-obsidian 3D animated voxel universe for the sidebar,
 * clearly distinct from the pages' dark dot-matrix background.
 */
export function SidebarVoxelBackdrop() {
  const { reducedMotion } = useMotionPreference();
  const webglReady = useSyncExternalStore(
    noopSubscribe,
    getSidebarWebGLSnapshot,
    () => null
  );
  const [contextLost, setContextLost] = useState(false);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
      style={{
        background:
          "linear-gradient(175deg, #120d29 0%, #0a1024 46%, #190b28 100%)",
      }}
    >
      {/* Subtle animated neon depth aura */}
      <div
        className={`absolute -left-10 top-10 h-44 w-44 rounded-full bg-purple/25 blur-3xl ${
          reducedMotion ? "" : "animate-pixel-shimmer"
        }`}
      />
      <div
        className={`absolute -right-8 bottom-16 h-40 w-40 rounded-full bg-cyan/20 blur-3xl ${
          reducedMotion ? "" : "animate-pixel-shimmer"
        }`}
        style={reducedMotion ? undefined : { animationDelay: "1.4s" }}
      />

      {/* Crisp pixel-tile texture (different from main page dots) */}
      <div
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            "linear-gradient(rgba(145,76,255,0.22) 1px, transparent 1px), linear-gradient(90deg, rgba(0,213,255,0.16) 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      />

      {/* Live 3D floating voxel blocks */}
      {!reducedMotion && webglReady === true && !contextLost ? (
        <SidebarSceneErrorBoundary>
          <div className="absolute inset-0 opacity-80">
            <LazySidebarVoxelScene onContextLost={() => setContextLost(true)} />
          </div>
        </SidebarSceneErrorBoundary>
      ) : null}

      {/* Soft readability vignette over center links */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, rgba(8,6,18,0.45) 0%, rgba(8,8,20,0.62) 50%, rgba(8,6,18,0.72) 100%)",
        }}
      />
    </div>
  );
}
