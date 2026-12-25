import type { SVGProps } from "react";

interface VyboraMarkProps extends SVGProps<SVGSVGElement> {
  size?: number;
}

/**
 * Original VYBORA V-shaped voxel portal emblem.
 * Constructed purely from stepped geometric blocks with Neon Nexus accents.
 */
export function VyboraMark({ size = 32, className, ...props }: VyboraMarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
      {...props}
    >
      <defs>
        <linearGradient id="vyb-portal-l" x1="4" y1="6" x2="20" y2="34" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#914CFF" />
          <stop offset="100%" stopColor="#5B21B6" />
        </linearGradient>
        <linearGradient id="vyb-portal-r" x1="36" y1="6" x2="20" y2="34" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#00D5FF" />
          <stop offset="100%" stopColor="#914CFF" />
        </linearGradient>
        <linearGradient id="vyb-core" x1="20" y1="10" x2="20" y2="26" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FF4FC8" />
          <stop offset="100%" stopColor="#00D5FF" />
        </linearGradient>
      </defs>

      {/* Outer stepped voxel frame */}
      <rect x="4" y="6" width="7" height="7" rx="1.2" fill="url(#vyb-portal-l)" />
      <rect x="7" y="13" width="7" height="7" rx="1.2" fill="url(#vyb-portal-l)" />
      <rect x="11" y="20" width="7" height="7" rx="1.2" fill="url(#vyb-portal-l)" />

      <rect x="29" y="6" width="7" height="7" rx="1.2" fill="url(#vyb-portal-r)" />
      <rect x="26" y="13" width="7" height="7" rx="1.2" fill="url(#vyb-portal-r)" />
      <rect x="22" y="20" width="7" height="7" rx="1.2" fill="url(#vyb-portal-r)" />

      {/* Portal keystone */}
      <rect x="16" y="27" width="8" height="7" rx="1.4" fill="#F5F3FF" />
      <rect x="17.5" y="28.5" width="5" height="4" rx="0.8" fill="#080810" />

      {/* Floating inner portal diamond pixel */}
      <rect x="16.5" y="10" width="7" height="7" rx="1.2" fill="url(#vyb-core)" opacity="0.95" />
      <rect x="18.5" y="12" width="3" height="3" rx="0.5" fill="#F5F3FF" />
    </svg>
  );
}

interface VyboraWordmarkProps {
  size?: "sm" | "md" | "lg";
  showTagline?: boolean;
}

export function VyboraWordmark({ size = "md", showTagline = false }: VyboraWordmarkProps) {
  const markSize = size === "lg" ? 40 : size === "sm" ? 26 : 32;
  const textClass =
    size === "lg"
      ? "text-2xl tracking-[0.18em]"
      : size === "sm"
        ? "text-sm tracking-[0.18em]"
        : "text-base tracking-[0.18em]";

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <VyboraMark size={markSize} />
      <span className="flex flex-col leading-none">
        <span className={`font-display font-bold text-ice ${textClass}`}>VYBORA</span>
        {showTagline ? (
          <span className="font-mono text-[10px] tracking-[0.24em] text-cyan mt-1">
            NEON NEXUS
          </span>
        ) : null}
      </span>
    </span>
  );
}
