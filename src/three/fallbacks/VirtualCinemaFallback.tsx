interface VirtualCinemaFallbackProps {
  participantCount: number;
  reason?: "loading" | "webgl-unavailable" | "reduced-motion";
}

/**
 * Crisp 2D/SVG fallback for Virtual Cinema mode.
 * Keeps the theater mood intact without WebGL or when reduced motion is enabled.
 */
export function VirtualCinemaFallback({
  participantCount,
  reason = "loading",
}: VirtualCinemaFallbackProps) {
  const occupied = Math.min(participantCount, 12);

  return (
    <div
      className="relative h-28 w-full overflow-hidden rounded-b-2xl border-t border-purple/25 bg-void"
      aria-hidden="true"
      data-cinema-fallback={reason}
    >
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 70% 100% at 50% 0%, rgba(145,76,255,0.22) 0%, rgba(0,213,255,0.08) 45%, rgba(8,8,16,0.98) 90%)",
        }}
      />
      <div className="nexus-grid absolute inset-0 opacity-30" />
      <div className="relative flex h-full items-end justify-center gap-3 pb-4 px-4">
        {Array.from({ length: 12 }).map((_, idx) => {
          const isOccupied = idx < occupied;
          return (
            <div
              key={idx}
              className={`h-7 w-7 rounded-t-lg border transition-colors ${
                isOccupied
                  ? "border-cyan/60 bg-purple/35 shadow-[0_0_16px_-4px_rgba(0,213,255,0.7)]"
                  : "border-border-subtle bg-obsidian/70"
              }`}
            />
          );
        })}
      </div>
    </div>
  );
}
