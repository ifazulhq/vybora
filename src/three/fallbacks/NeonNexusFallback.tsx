interface NeonNexusFallbackProps {
  reason?: "loading" | "webgl-unavailable" | "reduced-motion";
}

/**
 * Animated dot-matrix SVG fallback when WebGL is unavailable or loading,
 * and calm static backdrop when reduced motion is enabled.
 */
export function NeonNexusFallback({ reason = "loading" }: NeonNexusFallbackProps) {
  const animate = reason !== "reduced-motion";

  const dots = [
    { x: 110, y: 120, c: "#FFD23F", delay: "0s" },
    { x: 240, y: 260, c: "#2CE59B", delay: "0.7s" },
    { x: 380, y: 150, c: "#00D5FF", delay: "1.4s" },
    { x: 960, y: 110, c: "#FF4FC8", delay: "0.4s" },
    { x: 1090, y: 290, c: "#914CFF", delay: "1.1s" },
    { x: 870, y: 470, c: "#FFD23F", delay: "1.8s" },
    { x: 180, y: 490, c: "#00D5FF", delay: "2.2s" },
    { x: 1040, y: 510, c: "#2CE59B", delay: "0.9s" },
  ];

  return (
    <div
      className="dot-matrix-bg relative h-full w-full overflow-hidden"
      aria-hidden="true"
      data-nexus-fallback={reason}
    >
      <svg
        viewBox="0 0 1200 720"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-full w-full object-cover opacity-90"
        preserveAspectRatio="xMidYMid slice"
      >
        {dots.map((d, i) => (
          <rect
            key={i}
            x={d.x}
            y={d.y}
            width="16"
            height="16"
            fill={d.c}
            className={animate ? "animate-voxel-float" : undefined}
            style={animate ? { animationDelay: d.delay } : undefined}
          />
        ))}

        {/* Framed original VYBORA V-portal voxel emblem */}
        <g transform="translate(600 320)">
          <rect
            x="-210"
            y="-128"
            width="420"
            height="256"
            stroke="#444454"
            strokeWidth="22"
            fill="#050508"
          />
          <rect x="-136" y="-82" width="44" height="44" fill="#3b3b49" />
          <rect
            x="-136"
            y="-82"
            width="22"
            height="22"
            fill="#FFD23F"
            className={animate ? "animate-pixel-shimmer" : undefined}
          />
          <rect x="-92" y="-38" width="44" height="44" fill="#3b3b49" />
          <rect x="-92" y="-16" width="22" height="22" fill="#00D5FF" />
          <rect x="-48" y="6" width="44" height="44" fill="#914CFF" />

          <rect x="92" y="-82" width="44" height="44" fill="#3b3b49" />
          <rect
            x="114"
            y="-60"
            width="22"
            height="22"
            fill="#FF4FC8"
            className={animate ? "animate-pixel-shimmer" : undefined}
          />
          <rect x="48" y="-38" width="44" height="44" fill="#3b3b49" />
          <rect x="48" y="-38" width="22" height="22" fill="#2CE59B" />
          <rect x="4" y="6" width="44" height="44" fill="#00D5FF" />

          <rect x="-22" y="50" width="44" height="40" fill="#F5F3FF" />
        </g>
      </svg>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-void to-transparent" />
    </div>
  );
}
