"use client";

import { Tv, Volume2, VolumeX } from "lucide-react";
import { useAmbientSound } from "@/hooks/useAmbientSound";
import { useMotionPreference } from "@/hooks/useMotionPreference";

const EQ_BARS = [
  { id: "b1", delay: "0ms" },
  { id: "b2", delay: "160ms" },
  { id: "b3", delay: "320ms" },
  { id: "b4", delay: "480ms" },
] as const;

interface SoundToggleButtonProps {
  /** "panel" includes full voxel frame + optional volume slider; "compact" fits headers/toolbars. */
  variant?: "panel" | "compact";
  className?: string;
}

export function SoundToggleButton({
  variant = "panel",
  className = "",
}: SoundToggleButtonProps) {
  const {
    enabled,
    isPlaying,
    mutedForMedia,
    volume,
    supported,
    toggleSound,
    setVolume,
  } = useAmbientSound();
  const { reducedMotion } = useMotionPreference();

  if (!supported) return null;

  const stateClasses = mutedForMedia
    ? "border-gold/75 bg-gold/14 text-gold shadow-[0_0_16px_-6px_rgba(255,210,63,0.65)] hover:border-gold"
    : isPlaying
      ? "border-cyan/80 bg-cyan/16 text-cyan shadow-[0_0_20px_-6px_rgba(0,213,255,0.7)] hover:border-mint hover:text-mint"
      : "border-border-strong bg-void/75 text-ice/80 hover:border-purple/80 hover:bg-purple/18 hover:text-ice";

  const label = mutedForMedia
    ? "Auto-Muted"
    : isPlaying
      ? "Sound On"
      : "Sound Off";

  const ariaLabel = mutedForMedia
    ? "Background music paused while video audio plays. Click to turn off ambient sound."
    : isPlaying
      ? "Turn off ambient voxel sound"
      : "Turn on ambient voxel sound";

  if (variant === "compact") {
    return (
      <button
        type="button"
        onClick={() => void toggleSound()}
        aria-pressed={enabled}
        aria-label={ariaLabel}
        title={ariaLabel}
        className={`group relative inline-flex items-center gap-2 border-2 px-2.5 py-1.5 font-mono text-[11px] font-bold uppercase tracking-wider backdrop-blur-xs transition-all duration-150 active:scale-95 ${stateClasses} ${className}`}
      >
        {/* Corner pixel accents when active */}
        {enabled ? (
          <>
            <span
              aria-hidden="true"
              className={`absolute left-0 top-0 h-1 w-1 ${
                mutedForMedia ? "bg-gold" : "bg-cyan"
              }`}
            />
            <span
              aria-hidden="true"
              className={`absolute bottom-0 right-0 h-1 w-1 ${
                mutedForMedia ? "bg-gold" : "bg-mint"
              }`}
            />
          </>
        ) : null}

        {mutedForMedia ? (
          <Tv className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        ) : isPlaying ? (
          <span className="flex h-3.5 items-end gap-[2px]" aria-hidden="true">
            {EQ_BARS.slice(0, 3).map((bar) => (
              <span
                key={bar.id}
                className={`w-[3px] bg-current ${
                  reducedMotion ? "h-2.5" : "animate-voxel-eq"
                }`}
                style={
                  reducedMotion
                    ? undefined
                    : { animationDelay: bar.delay, height: "100%" }
                }
              />
            ))}
          </span>
        ) : (
          <VolumeX className="h-3.5 w-3.5 shrink-0 text-soft group-hover:text-ice" aria-hidden="true" />
        )}

        <span>{label}</span>
      </button>
    );
  }

  return (
    <div className={`space-y-2 ${className}`}>
      <button
        type="button"
        onClick={() => void toggleSound()}
        aria-pressed={enabled}
        aria-label={ariaLabel}
        title={ariaLabel}
        className={`group relative flex w-full items-center justify-between gap-2 border-2 px-3 py-2 font-mono text-xs font-bold uppercase tracking-wider backdrop-blur-xs transition-all duration-150 active:scale-[0.97] ${stateClasses}`}
      >
        <span className="flex items-center gap-2">
          {mutedForMedia ? (
            <Tv className="h-4 w-4 shrink-0" aria-hidden="true" />
          ) : isPlaying ? (
            <Volume2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          ) : (
            <VolumeX className="h-4 w-4 shrink-0 text-soft group-hover:text-ice" aria-hidden="true" />
          )}
          <span>{label}</span>
        </span>

        {/* Live 4-bar voxel equalizer */}
        {isPlaying ? (
          <span className="flex h-3.5 items-end gap-[2px]" aria-hidden="true">
            {EQ_BARS.map((bar) => (
              <span
                key={bar.id}
                className={`w-[3px] bg-cyan group-hover:bg-mint ${
                  reducedMotion ? "h-2" : "animate-voxel-eq"
                }`}
                style={
                  reducedMotion
                    ? undefined
                    : { animationDelay: bar.delay, height: "100%" }
                }
              />
            ))}
          </span>
        ) : (
          <span
            aria-hidden="true"
            className={`h-2 w-2 ${
              mutedForMedia ? "bg-gold animate-pixel-shimmer" : "bg-soft/45"
            }`}
          />
        )}

        {enabled ? (
          <>
            <span
              aria-hidden="true"
              className={`absolute left-0 top-0 h-1.5 w-1.5 ${
                mutedForMedia ? "bg-gold" : "bg-cyan"
              }`}
            />
            <span
              aria-hidden="true"
              className={`absolute bottom-0 right-0 h-1.5 w-1.5 ${
                mutedForMedia ? "bg-gold" : "bg-mint"
              }`}
            />
          </>
        ) : null}
      </button>

      {mutedForMedia ? (
        <p className="font-mono text-[10px] leading-snug text-gold/90">
          Paused for active video audio. Resumes automatically when paused or muted.
        </p>
      ) : null}

      {enabled && !mutedForMedia ? (
        <label className="flex items-center gap-2 font-mono text-[10px] text-soft">
          <span>VOL</span>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={volume}
            onChange={(e) => setVolume(Number.parseFloat(e.target.value))}
            aria-label="Ambient sound volume"
            className="h-1 flex-1 accent-cyan cursor-pointer"
          />
          <span className="w-7 text-right text-cyan">
            {Math.round(volume * 100)}%
          </span>
        </label>
      ) : null}
    </div>
  );
}
