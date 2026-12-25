interface NeonNexusFallbackProps {
  reason?: "loading" | "webgl-unavailable" | "reduced-motion";
}

/**
 * High-craft 2D/SVG voxel city & glowing V-portal fallback.
 * Ensures Neon Nexus remains atmospheric and legible without WebGL or with reduced motion.
 */
export function NeonNexusFallback({ reason = "loading" }: NeonNexusFallbackProps) {
  return (
    <div
      className="relative h-full w-full overflow-hidden bg-void"
      aria-hidden="true"
      data-nexus-fallback={reason}
    >
      {/* Layered atmospheric glow */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 60% 50% at 50% 42%, rgba(145,76,255,0.28) 0%, rgba(0,213,255,0.12) 40%, rgba(8,8,16,0.98) 78%)",
        }}
      />

      {/* Perspective grid floor */}
      <div className="nexus-grid nexus-radial-mask absolute inset-0 opacity-70" />

      {/* Original sculptural SVG voxel skyline + portal */}
      <svg
        viewBox="0 0 1200 680"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="absolute inset-0 h-full w-full object-cover opacity-90"
        preserveAspectRatio="xMidYMax slice"
      >
        <defs>
          <linearGradient id="sky-beam" x1="600" y1="90" x2="600" y2="540" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#00D5FF" stopOpacity="0.4" />
            <stop offset="50%" stopColor="#914CFF" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#080810" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="tower-dark" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1A1929" />
            <stop offset="100%" stopColor="#080810" />
          </linearGradient>
        </defs>

        {/* Central portal vertical beam */}
        <polygon points="480,540 720,540 650,70 550,70" fill="url(#sky-beam)" />

        {/* Distant voxel monolith silhouettes */}
        <rect x="60" y="290" width="84" height="390" fill="url(#tower-dark)" />
        <rect x="160" y="220" width="66" height="460" fill="url(#tower-dark)" />
        <rect x="245" y="330" width="96" height="350" fill="url(#tower-dark)" />
        <rect x="360" y="270" width="74" height="410" fill="url(#tower-dark)" />
        <rect x="765" y="260" width="78" height="420" fill="url(#tower-dark)" />
        <rect x="860" y="310" width="94" height="370" fill="url(#tower-dark)" />
        <rect x="975" y="210" width="72" height="470" fill="url(#tower-dark)" />
        <rect x="1065" y="300" width="88" height="380" fill="url(#tower-dark)" />

        {/* Emissive window strips */}
        <rect x="176" y="246" width="6" height="46" fill="#00D5FF" opacity="0.65" />
        <rect x="190" y="280" width="6" height="28" fill="#914CFF" opacity="0.7" />
        <rect x="380" y="296" width="5" height="38" fill="#FF4FC8" opacity="0.55" />
        <rect x="786" y="286" width="6" height="52" fill="#914CFF" opacity="0.65" />
        <rect x="994" y="240" width="6" height="40" fill="#00D5FF" opacity="0.65" />
        <rect x="1012" y="292" width="5" height="26" fill="#FF4FC8" opacity="0.55" />

        {/* Floating V-portal frame */}
        <g transform="translate(600 285)">
          <rect x="-112" y="-110" width="38" height="38" rx="4" fill="#914CFF" opacity="0.88" />
          <rect x="-82" y="-66" width="38" height="38" rx="4" fill="#7B3FE4" opacity="0.9" />
          <rect x="-52" y="-22" width="38" height="38" rx="4" fill="#6D28D9" opacity="0.92" />

          <rect x="74" y="-110" width="38" height="38" rx="4" fill="#00D5FF" opacity="0.88" />
          <rect x="44" y="-66" width="38" height="38" rx="4" fill="#38BDF8" opacity="0.88" />
          <rect x="14" y="-22" width="38" height="38" rx="4" fill="#914CFF" opacity="0.9" />

          <rect x="-22" y="22" width="44" height="36" rx="5" fill="#F5F3FF" opacity="0.95" />
          <rect x="-12" y="31" width="24" height="18" rx="2" fill="#080810" />

          <rect x="-18" y="-76" width="36" height="36" rx="4" fill="#FF4FC8" opacity="0.82" />
          <rect x="-9" y="-67" width="18" height="18" rx="2" fill="#F5F3FF" opacity="0.9" />
        </g>

        {/* Horizon ground edge */}
        <line x1="0" y1="538" x2="1200" y2="538" stroke="#914CFF" strokeOpacity="0.28" strokeWidth="1.5" />
      </svg>

      {/* Bottom vignette blend into content */}
      <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-void via-void/75 to-transparent" />
    </div>
  );
}
