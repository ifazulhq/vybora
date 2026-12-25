"use client";

import { motion } from "framer-motion";
import { useMotionPreference } from "@/hooks/useMotionPreference";

const VOXEL_BLOCKS = [
  { color: "#914CFF", height: 28, delay: 0.0 },
  { color: "#00D5FF", height: 42, delay: 0.12 },
  { color: "#FF4FC8", height: 22, delay: 0.24 },
  { color: "#FFD23F", height: 36, delay: 0.36 },
  { color: "#2CE59B", height: 48, delay: 0.48 },
  { color: "#914CFF", height: 30, delay: 0.6 },
  { color: "#00D5FF", height: 44, delay: 0.72 },
  { color: "#FF4FC8", height: 26, delay: 0.84 },
  { color: "#FFD23F", height: 38, delay: 0.96 },
  { color: "#2CE59B", height: 32, delay: 1.08 },
  { color: "#914CFF", height: 46, delay: 1.2 },
  { color: "#00D5FF", height: 24, delay: 1.32 },
] as const;

/**
 * Animated Neon Nexus voxel skyline / signal pulse strip.
 * Replaces static development-phase notes with living brand energy.
 */
export function VoxelPulseBanner({
  heading = "Neon Nexus Signal",
  caption = "Watch rooms, communities, voice lounges, and Virtual Cinema are online.",
}: {
  heading?: string;
  caption?: string;
}) {
  const { reducedMotion } = useMotionPreference();

  return (
    <div className="voxel-frame voxel-glass relative overflow-hidden p-5 sm:p-6">
      {/* Subtle drifting neon pixel glow */}
      <div
        className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full opacity-25 blur-3xl"
        style={{ background: "radial-gradient(circle, #914CFF, #00D5FF 70%, transparent)" }}
        aria-hidden="true"
      />

      <div className="relative flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="inline-flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-cyan">
            <span className="h-2 w-2 bg-mint animate-pixel-shimmer" />
            {heading}
          </p>
          <h2 className="mt-2 font-display text-2xl font-bold text-ice">
            Your world is live &amp; ready
          </h2>
          <p className="mt-1 max-w-md text-xs leading-relaxed text-soft">
            {caption}
          </p>
        </div>

        {/* Animated voxel skyline equalizer */}
        <div
          className="flex h-14 items-end gap-1.5"
          aria-hidden="true"
        >
          {VOXEL_BLOCKS.map((b, i) => (
            <motion.span
              key={i}
              style={{ backgroundColor: b.color, height: b.height }}
              className="w-3 origin-bottom"
              animate={
                reducedMotion
                  ? undefined
                  : { scaleY: [0.42, 1, 0.58, 0.92, 0.42] }
              }
              transition={
                reducedMotion
                  ? undefined
                  : {
                      duration: 2.6,
                      delay: b.delay,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }
              }
            />
          ))}
        </div>
      </div>
    </div>
  );
}
