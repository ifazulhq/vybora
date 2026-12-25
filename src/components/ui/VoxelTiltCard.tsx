"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { useMotionPreference } from "@/hooks/useMotionPreference";

export type VoxelAccent = "purple" | "cyan" | "gold" | "mint" | "pink";

const ACCENT_HEX: Record<VoxelAccent, string> = {
  purple: "#914CFF",
  cyan: "#00D5FF",
  gold: "#FFD23F",
  mint: "#2CE59B",
  pink: "#FF4FC8",
};

const ACCENT_GLOW_RGBA: Record<VoxelAccent, string> = {
  purple: "rgba(145, 76, 255, 0.34)",
  cyan: "rgba(0, 213, 255, 0.32)",
  gold: "rgba(255, 210, 63, 0.28)",
  mint: "rgba(44, 229, 155, 0.28)",
  pink: "rgba(255, 79, 200, 0.32)",
};

const ACCENT_BORDER_CLASS: Record<VoxelAccent, string> = {
  purple: "border-purple/35 hover:border-purple",
  cyan: "border-cyan/35 hover:border-cyan",
  gold: "border-gold/35 hover:border-gold",
  mint: "border-mint/35 hover:border-mint",
  pink: "border-pink/35 hover:border-pink",
};

interface VoxelTiltCardProps {
  children: React.ReactNode;
  accent?: VoxelAccent;
  href?: string;
  className?: string;
  voxelFrame?: boolean;
}

/**
 * Interactive 3D hover-tilt card with upward lift, cursor-tracking neon aura,
 * and glowing voxel corner pixels. Respects prefers-reduced-motion.
 */
export function VoxelTiltCard({
  children,
  accent = "purple",
  href,
  className = "",
  voxelFrame = false,
}: VoxelTiltCardProps) {
  const { reducedMotion } = useMotionPreference();
  const cardRef = useRef<HTMLDivElement>(null);

  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);
  const [hovered, setHovered] = useState(false);
  const [spot, setSpot] = useState({ x: 50, y: 50 });

  const springConfig = { stiffness: 260, damping: 22, mass: 0.6 };
  const rotateX = useSpring(useTransform(mouseY, [0, 1], [7.5, -7.5]), springConfig);
  const rotateY = useSpring(useTransform(mouseX, [0, 1], [-8.5, 8.5]), springConfig);

  const hex = ACCENT_HEX[accent];
  const glow = ACCENT_GLOW_RGBA[accent];

  const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el || reducedMotion) return;
    const rect = el.getBoundingClientRect();
    const nx = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
    const ny = Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height));
    mouseX.set(nx);
    mouseY.set(ny);
    setSpot({ x: nx * 100, y: ny * 100 });
  };

  const handleMouseLeave = () => {
    setHovered(false);
    mouseX.set(0.5);
    mouseY.set(0.5);
  };

  const cardInner = (
    <div
      style={{ perspective: "1100px" }}
      className="h-full"
    >
      <motion.div
        ref={cardRef}
        onMouseEnter={() => setHovered(true)}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={
          reducedMotion
            ? undefined
            : {
                rotateX,
                rotateY,
                transformStyle: "preserve-3d",
                boxShadow: hovered
                  ? `0 22px 46px -16px ${glow}, 0 0 28px -8px ${glow}, 5px 5px 0 0 ${glow}`
                  : voxelFrame
                    ? `5px 5px 0 0 rgba(145, 76, 255, 0.24)`
                    : "none",
              }
        }
        animate={
          reducedMotion
            ? undefined
            : {
                y: hovered ? -8 : 0,
                scale: hovered ? 1.015 : 1,
              }
        }
        transition={{ type: "spring", stiffness: 300, damping: 22 }}
        className={`voxel-glass group relative h-full overflow-hidden border transition-colors duration-200 ${
          voxelFrame ? "border-2" : ""
        } ${ACCENT_BORDER_CLASS[accent]} ${className}`}
      >
        {/* Dynamic cursor-tracking glowing background aura */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          style={{
            opacity: hovered ? 1 : 0,
            background: `radial-gradient(380px circle at ${spot.x}% ${spot.y}%, ${glow}, rgba(8,8,16,0) 70%)`,
          }}
        />

        {/* Subtle ambient corner glow line along top edge on hover */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[2px] transition-opacity duration-200"
          style={{
            opacity: hovered ? 1 : 0,
            background: `linear-gradient(90deg, transparent, ${hex}, transparent)`,
          }}
        />

        {/* Four crisp voxel corner pixel brackets */}
        <span
          aria-hidden="true"
          style={{ backgroundColor: hex }}
          className={`pointer-events-none absolute left-0 top-0 h-1.5 w-1.5 transition-opacity duration-200 ${
            hovered ? "opacity-100" : "opacity-0"
          }`}
        />
        <span
          aria-hidden="true"
          style={{ backgroundColor: hex }}
          className={`pointer-events-none absolute right-0 top-0 h-1.5 w-1.5 transition-opacity duration-200 ${
            hovered ? "opacity-100" : "opacity-0"
          }`}
        />
        <span
          aria-hidden="true"
          style={{ backgroundColor: hex }}
          className={`pointer-events-none absolute bottom-0 left-0 h-1.5 w-1.5 transition-opacity duration-200 ${
            hovered ? "opacity-100" : "opacity-0"
          }`}
        />
        <span
          aria-hidden="true"
          style={{ backgroundColor: hex }}
          className={`pointer-events-none absolute bottom-0 right-0 h-1.5 w-1.5 transition-opacity duration-200 ${
            hovered ? "opacity-100" : "opacity-0"
          }`}
        />

        {/* Foreground content slightly elevated in Z */}
        <div
          className="relative z-10 h-full"
          style={reducedMotion ? undefined : { transform: "translateZ(16px)" }}
        >
          {children}
        </div>
      </motion.div>
    </div>
  );

  if (href) {
    return (
      <Link href={href} className="block h-full focus-visible:outline-offset-4">
        {cardInner}
      </Link>
    );
  }

  return cardInner;
}
