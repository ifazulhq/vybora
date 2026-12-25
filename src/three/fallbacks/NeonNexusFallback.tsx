interface NeonNexusFallbackProps {
  reason?: "loading" | "webgl-unavailable" | "reduced-motion";
}

/**
 * Crisp isometric dot-matrix SVG fallback matching the voxel diorama world.
 * Renders cleanly when WebGL is unavailable or reduced motion is enabled.
 */
export function NeonNexusFallback({ reason = "loading" }: NeonNexusFallbackProps) {
  const dots = [
    { x: 110, y: 120, c: "#FFD23F" },
    { x: 240, y: 260, c: "#2CE59B" },
    { x: 380, y: 150, c: "#00D5FF" },
    { x: 960, y: 110, c: "#FF4FC8" },
    { x: 1090, y: 290, c: "#914CFF" },
    { x: 870, y: 470, c: "#FFD23F" },
    { x: 180, y: 490, c: "#00D5FF" },
    { x: 1040, y: 510, c: "#2CE59B" },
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
        {/* Scattered vivid voxel accent blocks */}
        {dots.map((d, i) => (
          <rect
            key={i}
            x={d.x}
            y={d.y}
            width="16"
            height="16"
            fill={d.c}
            opacity="0.9"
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
          {/* Left stepped voxel arm */}
          <rect x="-136" y="-82" width="44" height="44" fill="#3b3b49" />
          <rect x="-136" y="-82" width="22" height="22" fill="#FFD23F" />
          <rect x="-92" y="-38" width="44" height="44" fill="#3b3b49" />
          <rect x="-92" y="-16" width="22" height="22" fill="#00D5FF" />
          <rect x="-48" y="6" width="44" height="44" fill="#914CFF" />

          {/* Right stepped voxel arm */}
          <rect x="92" y="-82" width="44" height="44" fill="#3b3b49" />
          <rect x="114" y="-60" width="22" height="22" fill="#FF4FC8" />
          <rect x="48" y="-38" width="44" height="44" fill="#3b3b49" />
          <rect x="48" y="-38" width="22" height="22" fill="#2CE59B" />
          <rect x="4" y="6" width="44" height="44" fill="#00D5FF" />

          {/* Keystone */}
          <rect x="-22" y="50" width="44" height="40" fill="#F5F3FF" />
        </g>

        {/* Distant isometric diorama silhouettes */}
        <g transform="translate(940 430)" opacity="0.7">
          <rect x="0" y="20" width="84" height="48" fill="#181725" />
          <rect x="12" y="8" width="60" height="14" fill="#914CFF" />
          <rect x="18" y="34" width="12" height="12" fill="#00D5FF" />
          <rect x="48" y="34" width="12" height="12" fill="#FFD23F" />
        </g>
        <g transform="translate(150 420)" opacity="0.65">
          <circle cx="42" cy="42" r="36" fill="#00D5FF" fillOpacity="0.18" stroke="#00D5FF" strokeWidth="3" />
          <rect x="30" y="30" width="24" height="24" fill="#F5F3FF" fillOpacity="0.65" />
        </g>
      </svg>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-void to-transparent" />
    </div>
  );
}
