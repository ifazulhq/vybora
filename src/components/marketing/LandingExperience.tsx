"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Box,
  CheckCircle2,
  Compass,
  Menu,
  Mic,
  MonitorUp,
  Play,
  Radio,
  ShieldCheck,
  Sparkles,
  Square,
  Users,
  Video,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { BRAND, COMMUNITY_PILLARS, CONCEPT_ROOMS } from "@/config/brand";
import { useAmbientSound } from "@/hooks/useAmbientSound";
import { useMotionPreference } from "@/hooks/useMotionPreference";
import { NeonNexusViewport } from "@/three/scenes/NeonNexusViewport";
import { MarketingFooter } from "@/components/marketing/MarketingFooter";
import { ButtonLink } from "@/components/ui/Button";
import { EmptyState, StatusBadge } from "@/components/ui/StatePatterns";
import { VyboraMark } from "@/components/brand/VyboraLogo";

type ViewMode = "isometric" | "flat";
type WatchMode = "youtube" | "screenshare";
type RoomFilter = "All" | "Cinema" | "Creative" | "Hangout" | "Music";

const SECTIONS = [
  { id: "statement", code: "01", label: "Statement" },
  { id: "watch", code: "02", label: "Watch" },
  { id: "communities", code: "03", label: "Communities" },
  { id: "communicate", code: "04", label: "Voice & Share" },
  { id: "discover", code: "05", label: "Discover" },
] as const;

const ROOM_FILTERS: readonly RoomFilter[] = [
  "All",
  "Cinema",
  "Creative",
  "Hangout",
  "Music",
];

const SPLASH_PIXELS = [
  { left: "10%", top: "14%", color: "#FFD23F" },
  { left: "18%", top: "32%", color: "#2CE59B" },
  { left: "14%", top: "68%", color: "#00D5FF" },
  { left: "82%", top: "18%", color: "#FF4FC8" },
  { left: "88%", top: "40%", color: "#914CFF" },
  { left: "78%", top: "74%", color: "#FFD23F" },
  { left: "28%", top: "84%", color: "#00D5FF" },
  { left: "64%", top: "10%", color: "#2CE59B" },
];

function Reveal({
  children,
  reducedMotion,
  delay = 0,
  className = "",
}: {
  children: React.ReactNode;
  reducedMotion: boolean;
  delay?: number;
  className?: string;
}) {
  if (reducedMotion) return <div className={className}>{children}</div>;

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Chunky voxel framed emblem for the opening entry splash.
 * Inspired by isometric voxel architectural splash screens — 100% original to VYBORA.
 */
function VyboraSplashEmblem() {
  return (
    <div className="relative mx-auto w-full max-w-[520px] border-[10px] sm:border-[14px] border-[#3b3b49] bg-void px-6 py-10 sm:py-12">
      <svg
        viewBox="0 0 360 170"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-auto"
        aria-hidden="true"
      >
        {/* Stepped voxel "VYB" portal motif */}
        <rect x="26" y="18" width="28" height="28" fill="#3b3b49" />
        <rect x="26" y="18" width="14" height="14" fill="#FFD23F" />
        <rect x="44" y="46" width="28" height="28" fill="#3b3b49" />
        <rect x="44" y="60" width="14" height="14" fill="#00D5FF" />
        <rect x="62" y="74" width="28" height="28" fill="#914CFF" />
        <rect x="80" y="102" width="28" height="28" fill="#F5F3FF" />
        <rect x="98" y="74" width="28" height="28" fill="#00D5FF" />
        <rect x="116" y="46" width="28" height="28" fill="#3b3b49" />
        <rect x="130" y="46" width="14" height="14" fill="#2CE59B" />
        <rect x="134" y="18" width="28" height="28" fill="#3b3b49" />
        <rect x="148" y="32" width="14" height="14" fill="#FF4FC8" />

        {/* Vertical divider block */}
        <rect x="182" y="28" width="14" height="106" fill="#222038" />
        <rect x="182" y="72" width="14" height="22" fill="#FFD23F" />

        {/* Geometric voxel "01" / portal monolith */}
        <rect x="218" y="18" width="52" height="22" fill="#3b3b49" />
        <rect x="218" y="18" width="18" height="22" fill="#914CFF" />
        <rect x="218" y="40" width="20" height="72" fill="#3b3b49" />
        <rect x="250" y="40" width="20" height="72" fill="#3b3b49" />
        <rect x="250" y="64" width="20" height="20" fill="#00D5FF" />
        <rect x="218" y="112" width="52" height="22" fill="#3b3b49" />
        <rect x="236" y="112" width="16" height="22" fill="#2CE59B" />

        <rect x="292" y="18" width="38" height="22" fill="#3b3b49" />
        <rect x="302" y="40" width="20" height="72" fill="#3b3b49" />
        <rect x="302" y="88" width="20" height="20" fill="#FF4FC8" />
        <rect x="288" y="112" width="46" height="22" fill="#3b3b49" />
        <rect x="316" y="112" width="18" height="22" fill="#FFD23F" />
      </svg>
    </div>
  );
}

export function LandingExperience() {
  const { reducedMotion, toggleReducedMotion } = useMotionPreference();
  const { enabled: soundEnabled, volume, supported, toggleSound, setVolume } =
    useAmbientSound();

  const [entered, setEntered] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>("isometric");
  const [activeSection, setActiveSection] = useState<string>("statement");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [watchMode, setWatchMode] = useState<WatchMode>("youtube");
  const [roomFilter, setRoomFilter] = useState<RoomFilter>("All");

  // Track active section while scrolling
  useEffect(() => {
    if (!entered) return;
    const observers: IntersectionObserver[] = [];

    SECTIONS.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (!el) return;
      const obs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) setActiveSection(id);
          });
        },
        { rootMargin: "-35% 0px -50% 0px" }
      );
      obs.observe(el);
      observers.push(obs);
    });

    return () => observers.forEach((o) => o.disconnect());
  }, [entered]);

  const cardClass =
    viewMode === "isometric" && !reducedMotion
      ? "iso-card-tilted"
      : "iso-card-flat";

  const filteredRooms =
    roomFilter === "All"
      ? CONCEPT_ROOMS
      : CONCEPT_ROOMS.filter((room) => room.category === roomFilter);

  return (
    <div className="dot-matrix-bg relative min-h-screen bg-void text-ice">
      {/* Persistent fixed 3D Isometric Voxel World behind content */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <NeonNexusViewport reducedMotion={reducedMotion} viewMode={viewMode} />
        <div
          className="absolute inset-0 bg-gradient-to-r from-void/88 via-void/52 to-void/72"
          aria-hidden="true"
        />
      </div>

      {/* Opening Entry Splash Overlay (matching reference frame_01) */}
      <AnimatePresence>
        {!entered ? (
          <motion.div
            key="entry-splash"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reducedMotion ? 0.05 : 0.45 }}
            className="dot-matrix-bg fixed inset-0 z-50 flex flex-col justify-between p-6 sm:p-10 lg:p-14"
          >
            {/* Scattered vivid floating pixel cubes */}
            {SPLASH_PIXELS.map((px, i) => (
              <span
                key={i}
                aria-hidden="true"
                className="pointer-events-none absolute h-3.5 w-3.5 sm:h-4 sm:w-4"
                style={{ left: px.left, top: px.top, backgroundColor: px.color }}
              />
            ))}

            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-soft">
                Neon Nexus · Interactive Voxel World
              </span>
              <Link
                href="/login"
                className="font-mono text-xs text-soft transition-colors hover:text-cyan"
              >
                Skip to Sign in →
              </Link>
            </div>

            <div className="my-auto py-8">
              <VyboraSplashEmblem />
            </div>

            <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h1 className="font-display text-4xl sm:text-5xl font-bold leading-none text-ice tracking-wide">
                  {BRAND.name}
                </h1>
                <p className="mt-2 font-mono text-xs sm:text-sm uppercase tracking-[0.2em] text-cyan">
                  {BRAND.tagline}{" "}
                  <span className="text-soft/75 ml-2">Since 2026</span>
                </p>
              </div>

              <div className="flex flex-col items-start sm:items-end gap-2">
                <button
                  type="button"
                  onClick={() => setEntered(true)}
                  className="group inline-flex min-w-[210px] items-center justify-between border-2 border-ice/25 bg-[#3b3b49] px-6 py-4 font-display text-xl font-semibold text-ice transition-colors hover:border-cyan hover:bg-purple"
                >
                  <span>Enter</span>
                  <ArrowRight
                    className="h-5 w-5 transition-transform group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </button>
                <p className="font-mono text-[10px] text-soft/80">
                  Optional ambient audio plays only after you turn Sound On.
                </p>
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* Fixed Minimalist Left HUD Rail (matching reference frames 05–18) */}
      <aside className="fixed left-0 top-0 bottom-0 z-40 hidden w-56 flex-col justify-between p-6 lg:flex">
        <div>
          <button
            type="button"
            onClick={() => {
              setEntered(false);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className="group text-left focus-visible:outline-offset-4"
            aria-label="Return to VYBORA entry screen"
          >
            <div className="inline-flex items-center gap-2 border-2 border-[#3b3b49] bg-void/90 px-2.5 py-2 transition-colors group-hover:border-cyan">
              <VyboraMark size={24} />
              <span className="font-display text-lg font-bold tracking-wider text-ice">
                VYBORA
              </span>
            </div>
            <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.2em] text-soft">
              Neon Nexus
            </p>
          </button>

          {/* Vertical section list */}
          <nav aria-label="Sections" className="mt-10 space-y-2">
            {SECTIONS.map((s) => {
              const isActive = activeSection === s.id;
              return (
                <a
                  key={s.id}
                  href={`#${s.id}`}
                  className={`flex items-center gap-2 font-mono text-xs transition-colors ${
                    isActive
                      ? "font-bold text-ice"
                      : "text-soft/70 hover:text-ice"
                  }`}
                >
                  <span
                    className={isActive ? "text-cyan" : "text-soft/50"}
                  >
                    {s.code}
                  </span>
                  <span>{s.label}</span>
                </a>
              );
            })}
          </nav>

          {/* Signature Isometric / Flat View Toggle */}
          <div className="mt-10 space-y-2 border-t border-border-subtle pt-5">
            <p className="font-mono text-[10px] uppercase tracking-widest text-soft/75">
              View :
            </p>
            <div className="inline-flex items-center gap-2">
              <button
                type="button"
                onClick={() => setViewMode("isometric")}
                aria-pressed={viewMode === "isometric"}
                title="Isometric 3D view"
                className={`inline-flex h-8 w-8 items-center justify-center border transition-colors ${
                  viewMode === "isometric"
                    ? "border-cyan bg-cyan/15 text-cyan"
                    : "border-border-subtle bg-void/70 text-soft hover:text-ice"
                }`}
              >
                <Box className="h-4 w-4" aria-hidden="true" />
              </button>
              <span className="font-mono text-[10px] text-soft">→</span>
              <button
                type="button"
                onClick={() => setViewMode("flat")}
                aria-pressed={viewMode === "flat"}
                title="Flat reading view"
                className={`inline-flex h-8 w-8 items-center justify-center border transition-colors ${
                  viewMode === "flat"
                    ? "border-purple bg-purple/20 text-ice"
                    : "border-border-subtle bg-void/70 text-soft hover:text-ice"
                }`}
              >
                <Square className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Sound On/Off */}
          {supported ? (
            <div className="mt-6 space-y-1.5">
              <p className="font-mono text-[10px] uppercase tracking-widest text-soft/75">
                Sound :
              </p>
              <div className="flex items-center gap-2 font-mono text-xs">
                <button
                  type="button"
                  onClick={() => void toggleSound()}
                  className={
                    soundEnabled
                      ? "font-bold text-cyan"
                      : "text-soft hover:text-ice"
                  }
                >
                  {soundEnabled ? "On" : "Off"}
                </button>
                {soundEnabled ? (
                  <Volume2 className="h-3.5 w-3.5 text-cyan" aria-hidden="true" />
                ) : (
                  <VolumeX className="h-3.5 w-3.5 text-soft" aria-hidden="true" />
                )}
              </div>
              {soundEnabled ? (
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={volume}
                  onChange={(e) => setVolume(Number.parseFloat(e.target.value))}
                  aria-label="Ambient sound volume"
                  className="h-1 w-24 accent-cyan cursor-pointer"
                />
              ) : null}
            </div>
          ) : null}

          {/* Reduced Motion Toggle */}
          <div className="mt-5">
            <button
              type="button"
              onClick={toggleReducedMotion}
              aria-pressed={reducedMotion}
              className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-soft hover:text-cyan"
            >
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              Motion: {reducedMotion ? "Low" : "Full"}
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <ButtonLink href="/signup" variant="primary" size="sm">
            Get started
          </ButtonLink>
          <ButtonLink href="/login" variant="secondary" size="sm">
            Sign in
          </ButtonLink>
        </div>
      </aside>

      {/* Mobile / Tablet Top Header */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-border-subtle bg-void/90 px-4 backdrop-blur-md lg:hidden">
        <Link href="/" className="inline-flex items-center gap-2">
          <VyboraMark size={24} />
          <span className="font-display text-lg font-bold tracking-wider text-ice">
            VYBORA
          </span>
        </Link>
        <div className="flex items-center gap-2">
          <Link
            href="/login"
            className="font-mono text-xs text-soft hover:text-ice px-2"
          >
            Sign in
          </Link>
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            className="inline-flex h-9 w-9 items-center justify-center border border-border-strong bg-space text-ice"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </header>

      {mobileMenuOpen ? (
        <div className="fixed inset-x-0 top-14 z-30 border-b border-border-strong bg-space/95 p-5 backdrop-blur-md lg:hidden">
          <nav className="flex flex-col gap-2.5">
            {SECTIONS.map((s) => (
              <a
                key={s.id}
                href={`#${s.id}`}
                onClick={() => setMobileMenuOpen(false)}
                className="font-mono text-sm text-ice hover:text-cyan"
              >
                <span className="text-cyan mr-2">{s.code}</span>
                {s.label}
              </a>
            ))}
          </nav>
          <div className="mt-4 flex flex-wrap gap-2 border-t border-border-subtle pt-4">
            <button
              type="button"
              onClick={() =>
                setViewMode((m) => (m === "isometric" ? "flat" : "isometric"))
              }
              className="border border-border-strong bg-void px-3 py-1.5 font-mono text-xs text-ice"
            >
              View: {viewMode === "isometric" ? "Isometric" : "Flat"}
            </button>
            <button
              type="button"
              onClick={toggleReducedMotion}
              className="border border-border-strong bg-void px-3 py-1.5 font-mono text-xs text-ice"
            >
              Motion: {reducedMotion ? "Low" : "Full"}
            </button>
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

      {/* Main Scrollable Diorama Content */}
      <main id="main-content" className="relative z-10 lg:pl-56">
        {/* 01 STATEMENT */}
        <section
          id="statement"
          className="iso-stage flex min-h-screen items-center border-b border-border-subtle px-5 py-24 sm:px-10 lg:px-14"
        >
          <div className="mx-auto w-full max-w-5xl">
            <Reveal reducedMotion={reducedMotion}>
              <div className="mb-5 flex flex-wrap items-center gap-2">
                <StatusBadge tone="cyan">01 · STATEMENT</StatusBadge>
                <StatusBadge tone="purple">PIXEL VOXEL WORLD</StatusBadge>
              </div>

              <h2 className="font-display text-5xl sm:text-7xl font-bold leading-[0.98] tracking-tight text-ice">
                {BRAND.tagline}
              </h2>

              <p className="mt-6 max-w-2xl text-base leading-relaxed text-[#d7d3ee] sm:text-lg">
                {BRAND.description} Step inside a living isometric city built
                for synchronized watch parties, communities, voice lounges, and
                real-time screen sharing.
              </p>

              <div className="mt-9 flex flex-wrap items-center gap-3">
                <ButtonLink href="/signup" variant="primary" size="lg">
                  Enter VYBORA
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </ButtonLink>
                <button
                  type="button"
                  onClick={() =>
                    setViewMode((m) => (m === "isometric" ? "flat" : "isometric"))
                  }
                  className="inline-flex items-center gap-2 rounded-lg border border-border-strong bg-space/85 px-6 py-3.5 font-mono text-sm text-ice transition-colors hover:border-cyan hover:text-cyan"
                >
                  {viewMode === "isometric" ? (
                    <Square className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Box className="h-4 w-4" aria-hidden="true" />
                  )}
                  Switch to {viewMode === "isometric" ? "Flat View" : "3D View"}
                </button>
              </div>

              <dl className="mt-12 grid max-w-2xl grid-cols-2 gap-6 border-t border-border-strong/50 pt-6 sm:grid-cols-3">
                <div>
                  <dt className="font-mono text-[11px] uppercase tracking-wider text-soft">
                    Watch Modes
                  </dt>
                  <dd className="mt-1 font-mono text-sm font-semibold text-ice">
                    YouTube · Vimeo · Twitch
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-[11px] uppercase tracking-wider text-soft">
                    Media Layer
                  </dt>
                  <dd className="mt-1 font-mono text-sm font-semibold text-cyan">
                    LiveKit WebRTC SFU
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-[11px] uppercase tracking-wider text-soft">
                    Lounge Mode
                  </dt>
                  <dd className="mt-1 font-mono text-sm font-semibold text-gold">
                    3D Virtual Cinema
                  </dd>
                </div>
              </dl>
            </Reveal>
          </div>
        </section>

        {/* 02 WATCH TOGETHER */}
        <section
          id="watch"
          className="iso-stage border-b border-border-subtle px-5 py-24 sm:px-10 lg:px-14"
        >
          <div className="mx-auto grid w-full max-w-5xl gap-12 lg:grid-cols-12 lg:items-center">
            <Reveal reducedMotion={reducedMotion} className="lg:col-span-5">
              <StatusBadge tone="purple">02 · WATCH TOGETHER</StatusBadge>
              <h2 className="mt-4 font-display text-4xl font-bold tracking-tight text-ice">
                Shared screen. Zero confusion.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-soft sm:text-base">
                Every watch room separates official embedded playback from live
                WebRTC screen sharing. No re-streaming, no DRM bypasses.
              </p>

              <div
                role="tablist"
                aria-label="Watch mode comparison"
                className="mt-6 inline-flex border border-border-strong bg-space p-1"
              >
                <button
                  role="tab"
                  type="button"
                  aria-selected={watchMode === "youtube"}
                  onClick={() => setWatchMode("youtube")}
                  className={`inline-flex items-center gap-2 px-4 py-2 font-mono text-xs transition-colors ${
                    watchMode === "youtube"
                      ? "bg-purple text-ice font-bold"
                      : "text-soft hover:text-ice"
                  }`}
                >
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                  YouTube Sync
                </button>
                <button
                  role="tab"
                  type="button"
                  aria-selected={watchMode === "screenshare"}
                  onClick={() => setWatchMode("screenshare")}
                  className={`inline-flex items-center gap-2 px-4 py-2 font-mono text-xs transition-colors ${
                    watchMode === "screenshare"
                      ? "bg-cyan/20 text-cyan font-bold"
                      : "text-soft hover:text-ice"
                  }`}
                >
                  <MonitorUp className="h-3.5 w-3.5" aria-hidden="true" />
                  Screen Share
                </button>
              </div>

              <ul className="mt-6 space-y-2.5 text-sm text-[#d7d3ee]">
                {(watchMode === "youtube"
                  ? [
                      "Official YouTube IFrame Player API on every client.",
                      "Authoritative drift-corrected play, pause & seek.",
                      "Clear embed-restriction notices + Vimeo/Twitch tab.",
                    ]
                  : [
                      "Explicit browser tab/window/screen picker only.",
                      "Adaptive bitrate via LiveKit WebRTC SFU.",
                      "Persistent SHARING LIVE badge and instant stop.",
                    ]
                ).map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <CheckCircle2
                      className={`mt-0.5 h-4 w-4 shrink-0 ${
                        watchMode === "youtube" ? "text-purple" : "text-cyan"
                      }`}
                      aria-hidden="true"
                    />
                    {item}
                  </li>
                ))}
              </ul>
            </Reveal>

            <div className="lg:col-span-7">
              <div
                className={`voxel-frame bg-space/95 p-5 ${cardClass} ${
                  watchMode === "youtube" ? "border-purple/60" : "border-cyan/60"
                }`}
              >
                <div className="flex items-center justify-between border-b border-border-subtle pb-3 font-mono text-xs">
                  <span className="inline-flex items-center gap-2 text-ice">
                    <span
                      className={`h-2.5 w-2.5 ${
                        watchMode === "youtube" ? "bg-purple" : "bg-cyan"
                      }`}
                    />
                    {watchMode === "youtube"
                      ? "EMBEDDED YOUTUBE SYNC"
                      : "WEBRTC SFU SCREEN SHARE"}
                  </span>
                  <span className="text-gold">3D CINEMA READY</span>
                </div>

                <div className="dot-matrix-bg mt-4 aspect-video border border-border-subtle flex flex-col items-center justify-center p-6 text-center">
                  <div className="flex h-14 w-14 items-center justify-center border-2 border-border-strong bg-obsidian">
                    {watchMode === "youtube" ? (
                      <Play className="h-6 w-6 text-purple" aria-hidden="true" />
                    ) : (
                      <MonitorUp className="h-6 w-6 text-cyan" aria-hidden="true" />
                    )}
                  </div>
                  <p className="mt-4 font-display text-xl font-bold text-ice">
                    {watchMode === "youtube"
                      ? "Synced Watch Theater"
                      : "Live SFU Stream Deck"}
                  </p>
                  <p className="mt-1 font-mono text-xs text-soft">
                    Includes live chat · room polls · participant roles
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 03 COMMUNITIES */}
        <section
          id="communities"
          className="iso-stage border-b border-border-subtle px-5 py-24 sm:px-10 lg:px-14"
        >
          <div className="mx-auto w-full max-w-5xl">
            <Reveal reducedMotion={reducedMotion}>
              <StatusBadge tone="cyan">03 · COMMUNITIES</StatusBadge>
              <h2 className="mt-4 font-display text-4xl font-bold tracking-tight text-ice">
                Built for crews that outgrow a single call.
              </h2>
            </Reveal>

            <div className="mt-10 grid gap-5 md:grid-cols-3">
              {COMMUNITY_PILLARS.map((pillar, idx) => (
                <Reveal key={pillar.code} reducedMotion={reducedMotion} delay={idx * 0.08}>
                  <div
                    className={`h-full voxel-frame bg-space/95 p-6 ${cardClass}`}
                  >
                    <span className="font-mono text-xs font-bold uppercase tracking-widest text-gold">
                      {pillar.code}
                    </span>
                    <h3 className="mt-3 font-display text-2xl font-bold text-ice">
                      {pillar.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-soft">
                      {pillar.detail}
                    </p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* 04 VOICE & SHARE */}
        <section
          id="communicate"
          className="iso-stage border-b border-border-subtle px-5 py-24 sm:px-10 lg:px-14"
        >
          <div className="mx-auto grid w-full max-w-5xl gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6 grid gap-4 sm:grid-cols-2">
              {[
                { icon: Mic, color: "text-cyan", title: "Voice Lounges", body: "Device diagnostics, mute, echo cancellation & active speaker glow." },
                { icon: Video, color: "text-purple", title: "Opt-In Video", body: "Never auto-enabled. Max 6 active camera feeds subscribed." },
                { icon: Radio, color: "text-pink", title: "Resilient Sync", body: "Automatic ICE restart and live connection-quality telemetry." },
                { icon: ShieldCheck, color: "text-mint", title: "Scoped Tokens", body: "Short-lived server-issued LiveKit JWTs gated by room role." },
              ].map((card) => {
                const Icon = card.icon;
                return (
                  <div
                    key={card.title}
                    className={`border-2 border-border-strong bg-space/95 p-5 ${cardClass}`}
                  >
                    <Icon className={`h-5 w-5 ${card.color}`} aria-hidden="true" />
                    <h3 className="mt-3 font-display text-xl font-bold text-ice">
                      {card.title}
                    </h3>
                    <p className="mt-1.5 text-sm text-soft">{card.body}</p>
                  </div>
                );
              })}
            </div>

            <Reveal reducedMotion={reducedMotion} className="lg:col-span-6">
              <StatusBadge tone="pink">04 · VOICE &amp; SHARE</StatusBadge>
              <h2 className="mt-4 font-display text-4xl font-bold tracking-tight text-ice">
                Honest real-time engineering.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-soft sm:text-base">
                No fake zero-lag claims and no full-mesh bottlenecks. VYBORA
                pairs LiveKit SFU forwarding with adaptive quality, selective
                camera subscriptions, and clear free-tier vs. production limits.
              </p>
            </Reveal>
          </div>
        </section>

        {/* 05 DISCOVERY */}
        <section
          id="discover"
          className="iso-stage border-b border-border-subtle px-5 py-24 sm:px-10 lg:px-14"
        >
          <div className="mx-auto w-full max-w-5xl">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <StatusBadge tone="neutral">
                  <Compass className="h-3 w-3" aria-hidden="true" />
                  05 · DISCOVER
                </StatusBadge>
                <h2 className="mt-4 font-display text-4xl font-bold tracking-tight text-ice">
                  Public worlds. Private rooms stay private.
                </h2>
              </div>

              <div role="group" aria-label="Filter concept rooms" className="flex flex-wrap gap-1.5">
                {ROOM_FILTERS.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setRoomFilter(cat)}
                    aria-pressed={roomFilter === cat}
                    className={`border px-3 py-1.5 font-mono text-xs transition-colors ${
                      roomFilter === cat
                        ? "border-cyan bg-cyan/15 text-cyan font-bold"
                        : "border-border-subtle bg-space text-soft hover:text-ice"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-8">
              {filteredRooms.length === 0 ? (
                <EmptyState
                  title={`No ${roomFilter} concept previews yet`}
                  description="Sign in to browse live public rooms and scheduled community events."
                  action={
                    <button
                      type="button"
                      onClick={() => setRoomFilter("All")}
                      className="border border-border-strong bg-obsidian px-4 py-2 font-mono text-xs text-ice hover:bg-surface-elevated"
                    >
                      Show all previews
                    </button>
                  }
                />
              ) : (
                <div className="grid gap-5 md:grid-cols-3">
                  {filteredRooms.map((room) => (
                    <article
                      key={room.id}
                      className={`flex flex-col justify-between voxel-frame bg-space/95 p-6 ${cardClass}`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-xs text-gold">
                            {room.id}
                          </span>
                          <StatusBadge tone={room.accent}>{room.mode}</StatusBadge>
                        </div>
                        <h3 className="mt-4 font-display text-2xl font-bold text-ice">
                          {room.title}
                        </h3>
                        <p className="mt-2 text-sm text-soft">{room.description}</p>
                      </div>
                      <div className="mt-5 flex items-center justify-between border-t border-border-subtle pt-4 font-mono text-xs text-soft">
                        <span className="inline-flex items-center gap-1.5">
                          <Users className="h-3.5 w-3.5" aria-hidden="true" />
                          {room.visibility}
                        </span>
                        <span>{room.category}</span>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Closing Portal CTA */}
        <section className="px-5 py-24 text-center sm:px-10">
          <div className="mx-auto max-w-2xl voxel-frame bg-space/92 p-10">
            <div className="mx-auto flex h-16 w-16 items-center justify-center border-2 border-purple/50 bg-obsidian">
              <VyboraMark size={40} />
            </div>
            <h2 className="mt-6 font-display text-4xl sm:text-5xl font-bold text-ice">
              Ready to step inside?
            </h2>
            <p className="mx-auto mt-3 max-w-md text-sm text-soft">
              Create your VYBORA identity to join synchronized watch rooms,
              communities, voice lounges, and Virtual Cinema nights.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <ButtonLink href="/signup" variant="primary" size="lg">
                Create account
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </ButtonLink>
              <ButtonLink href="/login" variant="secondary" size="lg">
                Sign in
              </ButtonLink>
            </div>
          </div>
        </section>

        <MarketingFooter />
      </main>
    </div>
  );
}
