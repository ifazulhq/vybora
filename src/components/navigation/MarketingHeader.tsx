"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, Sparkles, Volume2, VolumeX, X } from "lucide-react";
import { NAV_LINKS } from "@/config/brand";
import { VyboraWordmark } from "@/components/brand/VyboraLogo";
import { ButtonLink } from "@/components/ui/Button";

interface MarketingHeaderProps {
  reducedMotion: boolean;
  onToggleReducedMotion: () => void;
  soundEnabled: boolean;
  soundSupported: boolean;
  soundVolume: number;
  onToggleSound: () => void;
  onVolumeChange: (value: number) => void;
}

export function MarketingHeader({
  reducedMotion,
  onToggleReducedMotion,
  soundEnabled,
  soundSupported,
  soundVolume,
  onToggleSound,
  onVolumeChange,
}: MarketingHeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-border-subtle bg-void/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          aria-label="VYBORA home"
          className="rounded-md focus-visible:outline-offset-4"
        >
          <VyboraWordmark size="md" showTagline />
        </Link>

        {/* Desktop navigation */}
        <nav aria-label="Primary" className="hidden md:flex items-center gap-1">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="rounded-lg px-3.5 py-2 text-sm text-soft transition-colors hover:bg-ice/5 hover:text-ice"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Right utility controls + auth links */}
        <div className="hidden md:flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleReducedMotion}
            aria-pressed={reducedMotion}
            title={reducedMotion ? "Reduced motion enabled" : "Enable reduced motion"}
            className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-mono transition-colors ${
              reducedMotion
                ? "border-cyan/45 bg-cyan/10 text-cyan"
                : "border-border-subtle bg-space text-soft hover:text-ice hover:border-border-strong"
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{reducedMotion ? "Motion: Low" : "Motion: Full"}</span>
          </button>

          {soundSupported ? (
            <div className="flex items-center gap-1.5 rounded-lg border border-border-subtle bg-space px-2 py-1">
              <button
                type="button"
                onClick={onToggleSound}
                aria-pressed={soundEnabled}
                aria-label={soundEnabled ? "Mute ambient sound" : "Enable ambient sound"}
                className={`inline-flex h-7 w-7 items-center justify-center rounded-md transition-colors ${
                  soundEnabled
                    ? "bg-purple/20 text-ice"
                    : "text-soft hover:text-ice"
                }`}
              >
                {soundEnabled ? (
                  <Volume2 className="h-3.5 w-3.5 text-cyan" aria-hidden="true" />
                ) : (
                  <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
                )}
              </button>
              {soundEnabled ? (
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={soundVolume}
                  onChange={(e) => onVolumeChange(Number.parseFloat(e.target.value))}
                  aria-label="Ambient sound volume"
                  className="h-1 w-14 accent-cyan cursor-pointer"
                />
              ) : null}
            </div>
          ) : null}

          <ButtonLink href="/login" variant="ghost" size="sm">
            Sign in
          </ButtonLink>
          <ButtonLink href="/signup" variant="primary" size="sm">
            Get started
          </ButtonLink>
        </div>

        {/* Mobile menu trigger */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav"
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border-subtle bg-space text-ice md:hidden"
        >
          {mobileOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Mobile drawer */}
      {mobileOpen ? (
        <div
          id="mobile-nav"
          className="border-t border-border-subtle bg-space/95 px-4 pb-5 pt-3 md:hidden"
        >
          <nav aria-label="Mobile primary" className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm text-ice hover:bg-ice/5"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border-subtle pt-4">
            <button
              type="button"
              onClick={onToggleReducedMotion}
              aria-pressed={reducedMotion}
              className="inline-flex items-center gap-1.5 rounded-lg border border-border-strong bg-obsidian px-3 py-2 text-xs font-mono text-ice"
            >
              <Sparkles className="h-3.5 w-3.5 text-cyan" aria-hidden="true" />
              {reducedMotion ? "Motion: Low" : "Motion: Full"}
            </button>
            {soundSupported ? (
              <button
                type="button"
                onClick={onToggleSound}
                aria-pressed={soundEnabled}
                className="inline-flex items-center gap-1.5 rounded-lg border border-border-strong bg-obsidian px-3 py-2 text-xs font-mono text-ice"
              >
                {soundEnabled ? (
                  <Volume2 className="h-3.5 w-3.5 text-cyan" aria-hidden="true" />
                ) : (
                  <VolumeX className="h-3.5 w-3.5 text-soft" aria-hidden="true" />
                )}
                {soundEnabled ? "Sound: On" : "Sound: Off"}
              </button>
            ) : null}
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2">
            <ButtonLink href="/login" variant="secondary" size="md">
              Sign in
            </ButtonLink>
            <ButtonLink href="/signup" variant="primary" size="md">
              Get started
            </ButtonLink>
          </div>
        </div>
      ) : null}
    </header>
  );
}
