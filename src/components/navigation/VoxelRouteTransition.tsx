"use client";

import { useMemo } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useMotionPreference } from "@/hooks/useMotionPreference";

const ROUTE_COLORS = [
  "#914CFF",
  "#00D5FF",
  "#FFD23F",
  "#2CE59B",
  "#FF4FC8",
] as const;

const ROUTE_LABELS: Record<string, { title: string; color: string }> = {
  "/dashboard": { title: "HOME", color: "#914CFF" },
  "/discover": { title: "DISCOVER", color: "#00D5FF" },
  "/rooms": { title: "WATCH ROOMS", color: "#914CFF" },
  "/watchlists": { title: "WATCHLISTS", color: "#FF4FC8" },
  "/communities": { title: "COMMUNITIES", color: "#FFD23F" },
  "/friends": { title: "FRIENDS", color: "#2CE59B" },
  "/messages": { title: "MESSAGES", color: "#FF4FC8" },
  "/events": { title: "EVENTS", color: "#00D5FF" },
  "/notifications": { title: "ALERTS", color: "#FFD23F" },
  "/settings": { title: "SETTINGS", color: "#2CE59B" },
};

const COLS = 8;
const ROWS = 5;

function getRouteMeta(pathname: string) {
  const match = Object.entries(ROUTE_LABELS).find(
    ([prefix]) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
  return match?.[1] ?? { title: "NEON NEXUS", color: "#00D5FF" };
}

/**
 * Playful, ultra-snappy voxel block-shutter portal transition whenever switching
 * sidebar routes — inspired by crisp block-building aesthetics while remaining
 * 100% original to VYBORA. Calm instant cut under prefers-reduced-motion.
 */
export function VoxelRouteTransition({
  pathname,
  children,
}: {
  pathname: string;
  children: React.ReactNode;
}) {
  const { reducedMotion } = useMotionPreference();
  const meta = getRouteMeta(pathname);

  const tiles = useMemo(
    () =>
      Array.from({ length: COLS * ROWS }, (_, idx) => {
        const col = idx % COLS;
        const row = Math.floor(idx / COLS);
        const delay = (col + row) * 0.018;
        const color = ROUTE_COLORS[(idx * 3 + row) % ROUTE_COLORS.length] ?? "#914CFF";
        return { idx, col, row, delay, color };
      }),
    []
  );

  if (reducedMotion) {
    return <div>{children}</div>;
  }

  return (
    <div className="relative">
      {/* Crisp stepped voxel wave overlay on route switch (non-blocking) */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`shutter-${pathname}`}
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-40 grid md:left-64"
          style={{
            gridTemplateColumns: `repeat(${COLS}, 1fr)`,
            gridTemplateRows: `repeat(${ROWS}, 1fr)`,
          }}
          initial="in"
          animate="out"
          exit={{ opacity: 0 }}
        >
          {tiles.map((t) => (
            <motion.div
              key={t.idx}
              style={{
                backgroundColor: t.idx % 3 === 0 ? meta.color : "#0b0b14",
                border: "1px solid rgba(245,243,255,0.06)",
              }}
              initial={{ opacity: 0.78, scale: 1 }}
              animate={{ opacity: 0, scale: 0.35 }}
              transition={{
                duration: 0.28,
                delay: t.delay,
                ease: [0.22, 1, 0.36, 1],
              }}
            />
          ))}
        </motion.div>
      </AnimatePresence>

      {/* Brief top voxel route banner flash */}
      <motion.div
        key={`flash-${pathname}`}
        aria-hidden="true"
        initial={{ opacity: 0.95, y: -12 }}
        animate={{ opacity: 0, y: -22 }}
        transition={{ duration: 0.65, delay: 0.16, ease: "easeOut" }}
        className="pointer-events-none fixed right-6 top-4 z-50 hidden items-center gap-2 border-2 bg-void/95 px-3 py-1 font-mono text-[11px] font-bold tracking-[0.2em] md:inline-flex"
        style={{ borderColor: meta.color, color: meta.color }}
      >
        <span className="h-2 w-2" style={{ backgroundColor: meta.color }} />
        ▸ {meta.title}
      </motion.div>

      {/* Stepped voxel entrance for new page content */}
      <motion.div
        key={`content-${pathname}`}
        initial={{ opacity: 0, y: 18, scale: 0.988 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.36, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
      >
        {children}
      </motion.div>
    </div>
  );
}
