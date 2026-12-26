"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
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
const ROWS = 4;

function getRouteMeta(pathname: string) {
  const match = Object.entries(ROUTE_LABELS).find(
    ([prefix]) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
  return match?.[1] ?? { title: "NEON NEXUS", color: "#00D5FF" };
}

/**
 * Ultra-snappy voxel block-shutter portal transition triggered immediately on click
 * (`transitionKey` = `${targetHref}-${tick}`), so transitions fire with 0ms perceived lag
 * the instant a user clicks any sidebar route!
 */
export function VoxelRouteTransition({
  pathname,
  transitionKey,
  children,
}: {
  pathname: string;
  transitionKey: string;
  children: React.ReactNode;
}) {
  const { reducedMotion } = useMotionPreference();
  const meta = getRouteMeta(pathname);

  const tiles = useMemo(
    () =>
      Array.from({ length: COLS * ROWS }, (_, idx) => {
        const col = idx % COLS;
        const row = Math.floor(idx / COLS);
        const delay = (col + row) * 0.008;
        const color = ROUTE_COLORS[(idx * 3 + row) % ROUTE_COLORS.length] ?? "#914CFF";
        return { idx, delay, color };
      }),
    []
  );

  if (reducedMotion) {
    return <div>{children}</div>;
  }

  return (
    <div className="relative">
      {/* Instant fast diagonal voxel wave (~180ms total) */}
      <div
        key={`shutter-${transitionKey}`}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-40 grid md:left-64"
        style={{
          gridTemplateColumns: `repeat(${COLS}, 1fr)`,
          gridTemplateRows: `repeat(${ROWS}, 1fr)`,
        }}
      >
        {tiles.map((t) => (
          <motion.div
            key={t.idx}
            style={{
              backgroundColor: t.idx % 3 === 0 ? meta.color : "#0b0b18",
              border: "1px solid rgba(245,243,255,0.06)",
            }}
            initial={{ opacity: 0.72, scale: 1 }}
            animate={{ opacity: 0, scale: 0.25 }}
            transition={{
              duration: 0.16,
              delay: t.delay,
              ease: "easeOut",
            }}
          />
        ))}
      </div>

      {/* Fast destination badge flash */}
      <motion.div
        key={`flash-${transitionKey}`}
        aria-hidden="true"
        initial={{ opacity: 0.95, y: -6 }}
        animate={{ opacity: 0, y: -18 }}
        transition={{ duration: 0.36, delay: 0.06, ease: "easeOut" }}
        className="pointer-events-none fixed right-6 top-4 z-50 hidden items-center gap-2 border-2 bg-void/95 px-3 py-1 font-mono text-[11px] font-bold tracking-[0.2em] md:inline-flex"
        style={{ borderColor: meta.color, color: meta.color }}
      >
        <span className="h-2 w-2" style={{ backgroundColor: meta.color }} />
        ▸ {meta.title}
      </motion.div>

      {/* Snappy content reveal */}
      <motion.div
        key={`content-${pathname}`}
        initial={{ opacity: 0.2, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.18, ease: "easeOut" }}
      >
        {children}
      </motion.div>
    </div>
  );
}
