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
      initial={{ opacity: 0, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function LandingExperience({
  initialEntered = false,
  isAuthenticated = false,
}: {
  initialEntered?: boolean;
  isAuthenticated?: boolean;
}) {
  const { reducedMotion, toggleReducedMotion } = useMotionPreference();
  const { enabled: soundEnabled, volume, supported, toggleSound, setVolume } =
    useAmbientSound();

  const [entered, setEntered] = useState(initialEntered);
  const [isHoveringEnter, setIsHoveringEnter] = useState(false);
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
        { rootMargin: "-30% 0px -50% 0px" }
      );
      obs.observe(el);
      observers.push(obs);
    });

    return () => observers.forEach((o) => o.disconnect());
  }, [entered]);

  const handleEnterWorld = () => {
    setIsHoveringEnter(false);
    setEntered(true);
    window.scrollTo({ top: 0, behavior: "auto" });
  };

  const cardClass =
    viewMode === "isometric" && !reducedMotion
      ? "iso-card-tilted"
      : "iso-card-flat";

  const filteredRooms =
    roomFilter === "All"
      ? CONCEPT_ROOMS
      : CONCEPT_ROOMS.filter((room) => room.category === roomFilter);

  return (
    <div className="relative min-h-screen bg-void text-ice">
      {/* Single continuous FULL-BLEED LIVE 3D animated voxel world */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <NeonNexusViewport
          reducedMotion={reducedMotion}
          entered={entered}
          isHoveringEnter={isHoveringEnter}
          viewMode={viewMode}
        />
        {/* Light vignette only — leaves the vibrant 3D animated world wide open! */}
        {entered ? (
          <div
            className="absolute inset-0 bg-gradient-to-r from-void/68 via-transparent to-void/25"
            aria-hidden="true"
          />
        ) : null}
      </div>

      {/* Transparent Entry HUD floating directly over the live 3D voxel emblem */}
      <AnimatePresence>
        {!entered ? (
          <motion.div
            key="entry-hud"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.04 }}
            transition={{ duration: reducedMotion ? 0.05 : 0.5 }}
            className="fixed inset-0 z-50 flex flex-col justify-between p-6 sm:p-10 lg:p-14 pointer-events-none"
          >
            <div className="flex items-center justify-between pointer-events-auto">
              <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.22em] text-ice/80">
                <span className="h-2 w-2 bg-cyan animate-pixel-shimmer" />
                Neon Nexus · Live 3D Voxel World
              </span>
              <div className="flex items-center gap-2">
                {isAuthenticated ? (
                  <Link
                    href="/dashboard"
                    className="voxel-glass border border-cyan/50 bg-cyan/10 px-3 py-1.5 font-mono text-xs font-bold text-cyan transition-colors hover:bg-cyan/20"
                  >
                    Go to Dashboard →
                  </Link>
                ) : (
                  <>
                    <Link
                      href="/signup"
                      className="voxel-glass border border-purple/60 bg-purple/25 px-3 py-1.5 font-mono text-xs font-bold text-ice transition-colors hover:bg-purple/40"
                    >
                      Sign up
                    </Link>
                    <Link
                      href="/login?next=/dashboard&reason=auth_required"
                      className="voxel-glass border border-border-strong px-3 py-1.5 font-mono text-xs text-ice/85 transition-colors hover:border-cyan hover:text-cyan"
                    >
                      Sign in
                    </Link>
                  </>
                )}
              </div>
            </div>

            <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between pointer-events-auto">
              <motion.div
                initial={reducedMotion ? undefined : { opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              >
                <h1 className="font-display text-4xl sm:text-6xl font-bold leading-none text-ice tracking-wide drop-shadow-[0_4px_20px_rgba(0,0,0,0.85)]">
                  {BRAND.name}
                </h1>
                <p className="mt-2 font-mono text-xs sm:text-sm uppercase tracking-[0.2em] text-cyan drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)]">
                  {BRAND.tagline}{" "}
                  <span className="text-ice/70 ml-2">Since 2026</span>
                </p>
              </motion.div>

              <motion.div
                initial={reducedMotion ? undefined : { opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
                className="flex flex-col items-start sm:items-end gap-2"
              >
                <button
                  type="button"
                  onClick={handleEnterWorld}
                  onMouseEnter={() => setIsHoveringEnter(true)}
                  onMouseLeave={() => setIsHoveringEnter(false)}
                  onFocus={() => setIsHoveringEnter(true)}
                  onBlur={() => setIsHoveringEnter(false)}
                  className="group inline-flex min-w-[220px] items-center justify-between border-2 border-ice/35 bg-[#3b3b49]/90 px-6 py-4 font-display text-2xl font-semibold text-ice backdrop-blur-sm transition-all duration-200 hover:border-cyan hover:bg-purple hover:-translate-y-0.5"
                >
                  <span>Enter</span>
                  <ArrowRight
                    className="h-5 w-5 transition-transform duration-200 group-hover:translate-x-1.5"
                    aria-hidden="true"
                  />
                </button>
                <p className="font-mono text-[10px] text-ice/75 drop-shadow-[0_1px_6px_rgba(0,0,0,0.9)]">
                  Hover to extrude · Click to dive into the 3D world
                </p>
              </motion.div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* Fixed Minimalist Left HUD Rail */}
      <AnimatePresence>
        {entered ? (
          <motion.aside
            key="hud-rail"
            initial={reducedMotion ? undefined : { opacity: 0, x: -24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.45, delay: 0.15 }}
            className="fixed left-0 top-0 bottom-0 z-40 hidden w-56 flex-col justify-between p-5 lg:flex"
          >
            <div className="voxel-glass border border-border-subtle p-4">
              <button
                type="button"
                onClick={() => {
                  setEntered(false);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className="group text-left focus-visible:outline-offset-4"
                aria-label="Return to VYBORA entry screen"
              >
                <div className="inline-flex items-center gap-2 border-2 border-[#3b3b49] bg-void/90 px-2.5 py-1.5 transition-colors group-hover:border-cyan">
                  <VyboraMark size={22} />
                  <span className="font-display text-lg font-bold tracking-wider text-ice">
                    VYBORA
                  </span>
                </div>
                <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.2em] text-cyan">
                  Neon Nexus
                </p>
              </button>

              {/* Vertical section list */}
              <nav aria-label="Sections" className="mt-7 space-y-1.5">
                {SECTIONS.map((s) => {
                  const isActive = activeSection === s.id;
                  return (
                    <a
                      key={s.id}
                      href={`#${s.id}`}
                      className={`flex items-center gap-2 font-mono text-xs transition-colors ${
                        isActive
                          ? "font-bold text-ice"
                          : "text-soft hover:text-ice"
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 transition-colors ${
                          isActive ? "bg-cyan" : "bg-transparent"
                        }`}
                      />
                      <span className={isActive ? "text-cyan" : "text-soft/60"}>
                        {s.code}
                      </span>
                      <span>{s.label}</span>
                    </a>
                  );
                })}
              </nav>

              {/* Signature Isometric / Flat View Toggle */}
              <div className="mt-7 space-y-2 border-t border-border-subtle pt-4">
                <p className="font-mono text-[10px] uppercase tracking-widest text-soft">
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
                        ? "border-cyan bg-cyan/20 text-cyan"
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
                        ? "border-purple bg-purple/25 text-ice"
                        : "border-border-subtle bg-void/70 text-soft hover:text-ice"
                    }`}
                  >
                    <Square className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* Sound On/Off */}
              {supported ? (
                <div className="mt-5 space-y-1.5">
                  <p className="font-mono text-[10px] uppercase tracking-widest text-soft">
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
                      className="h-1 w-full accent-cyan cursor-pointer"
                    />
                  ) : null}
                </div>
              ) : null}

              {/* Reduced Motion Toggle */}
              <div className="mt-4">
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
              {isAuthenticated ? (
                <ButtonLink href="/dashboard" variant="cyan" size="sm">
                  Go to Dashboard
                </ButtonLink>
              ) : (
                <>
                  <ButtonLink href="/signup" variant="primary" size="sm">
                    Sign up first
                  </ButtonLink>
                  <ButtonLink
                    href="/login?next=/dashboard&reason=auth_required"
                    variant="secondary"
                    size="sm"
                  >
                    Sign in
                  </ButtonLink>
                </>
              )}
            </div>
          </motion.aside>
        ) : null}
      </AnimatePresence>

      {/* Mobile / Tablet Top Header */}
      {entered ? (
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-border-subtle bg-void/85 px-4 backdrop-blur-md lg:hidden">
          <Link href="/" className="inline-flex items-center gap-2">
            <VyboraMark size={24} />
            <span className="font-display text-lg font-bold tracking-wider text-ice">
              VYBORA
            </span>
          </Link>
          <div className="flex items-center gap-2">
            <Link href="/login" className="font-mono text-xs text-soft hover:text-ice px-2">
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
      ) : null}

      {mobileMenuOpen && entered ? (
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
              onClick={() => setViewMode((m) => (m === "isometric" ? "flat" : "isometric"))}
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
            {isAuthenticated ? (
              <ButtonLink href="/dashboard" variant="cyan" size="md" className="col-span-2">
                Go to Dashboard
              </ButtonLink>
            ) : (
              <>
                <ButtonLink
                  href="/login?next=/dashboard&reason=auth_required"
                  variant="secondary"
                  size="md"
                >
                  Sign in
                </ButtonLink>
                <ButtonLink href="/signup" variant="primary" size="md">
                  Sign up
                </ButtonLink>
              </>
            )}
          </div>
        </div>
      ) : null}

      {/* Main Scrollable Diorama Content — keeps the live 3D world bright & visible! */}
      <main
        id="main-content"
        className={`relative z-10 overflow-x-clip lg:pl-56 transition-opacity duration-500 ${
          entered ? "opacity-100" : "opacity-0 pointer-events-none h-screen overflow-hidden"
        }`}
      >
        {/* 01 STATEMENT */}
        <section
          id="statement"
          className="iso-stage flex min-h-screen items-center px-5 py-24 sm:px-10 lg:px-14"
        >
          <div className="mx-auto w-full max-w-5xl">
            <Reveal reducedMotion={reducedMotion} className="voxel-glass max-w-2xl border border-border-strong p-7 sm:p-9">
              <div className="mb-4 flex flex-wrap items-center gap-2">
                <StatusBadge tone="cyan">01 · STATEMENT</StatusBadge>
                <StatusBadge tone="purple">LIVE 3D VOXEL WORLD</StatusBadge>
              </div>

              <h2 className="font-display text-5xl sm:text-6xl font-bold leading-[0.98] tracking-tight text-ice">
                {BRAND.tagline}
              </h2>

              <p className="mt-5 text-base leading-relaxed text-[#e0dcef]">
                {BRAND.description} Scroll through Neon Nexus — watch rooms,
                communities, voice lounges, and adaptive screen sharing in one
                living isometric world.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                {isAuthenticated ? (
                  <ButtonLink href="/dashboard" variant="primary" size="lg">
                    Go to Dashboard
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </ButtonLink>
                ) : (
                  <>
                    <ButtonLink href="/signup" variant="primary" size="lg">
                      Sign up to Enter
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </ButtonLink>
                    <ButtonLink
                      href="/login?next=/dashboard&reason=auth_required"
                      variant="secondary"
                      size="lg"
                    >
                      Sign in
                    </ButtonLink>
                  </>
                )}
                <button
                  type="button"
                  onClick={() =>
                    setViewMode((m) => (m === "isometric" ? "flat" : "isometric"))
                  }
                  className="inline-flex items-center gap-2 rounded-lg border border-border-strong bg-void/70 px-5 py-3 font-mono text-sm text-ice transition-colors hover:border-cyan hover:text-cyan"
                >
                  {viewMode === "isometric" ? (
                    <Square className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Box className="h-4 w-4" aria-hidden="true" />
                  )}
                  {viewMode === "isometric" ? "Flat View" : "3D View"}
                </button>
              </div>

              <dl className="mt-8 grid grid-cols-2 gap-5 border-t border-border-strong/40 pt-5 sm:grid-cols-3">
                <div>
                  <dt className="font-mono text-[10px] uppercase tracking-wider text-soft">
                    Watch Modes
                  </dt>
                  <dd className="mt-1 font-mono text-xs font-semibold text-ice">
                    YouTube · Vimeo · Twitch
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-[10px] uppercase tracking-wider text-soft">
                    Media Layer
                  </dt>
                  <dd className="mt-1 font-mono text-xs font-semibold text-cyan">
                    LiveKit WebRTC SFU
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-[10px] uppercase tracking-wider text-soft">
                    Lounge Mode
                  </dt>
                  <dd className="mt-1 font-mono text-xs font-semibold text-gold">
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
          className="iso-stage px-5 py-24 sm:px-10 lg:px-14"
        >
          <div className="mx-auto grid w-full max-w-5xl gap-10 lg:grid-cols-12 lg:items-center">
            <Reveal
              reducedMotion={reducedMotion}
              className="voxel-glass lg:col-span-5 border border-border-strong p-6"
            >
              <StatusBadge tone="purple">02 · WATCH TOGETHER</StatusBadge>
              <h2 className="mt-4 font-display text-4xl font-bold tracking-tight text-ice">
                Shared screen. Zero confusion.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#d7d3ee]">
                Every watch room separates official embedded playback from live
                WebRTC screen sharing. No re-streaming, no DRM bypasses.
              </p>

              <div
                role="tablist"
                aria-label="Watch mode comparison"
                className="mt-6 inline-flex border border-border-strong bg-void/80 p-1"
              >
                {(
                  [
                    { key: "youtube", label: "YouTube Sync", icon: Play },
                    { key: "screenshare", label: "Screen Share", icon: MonitorUp },
                  ] as const
                ).map(({ key, label, icon: Icon }) => {
                  const active = watchMode === key;
                  return (
                    <button
                      key={key}
                      role="tab"
                      type="button"
                      aria-selected={active}
                      onClick={() => setWatchMode(key)}
                      className={`relative inline-flex items-center gap-2 px-4 py-2 font-mono text-xs transition-colors ${
                        active ? "text-ice font-bold" : "text-soft hover:text-ice"
                      }`}
                    >
                      {active ? (
                        <motion.span
                          layoutId="watch-tab-indicator"
                          className={`absolute inset-0 ${
                            key === "youtube" ? "bg-purple" : "bg-cyan/30 border border-cyan/60"
                          }`}
                          transition={{ type: "spring", stiffness: 360, damping: 30 }}
                        />
                      ) : null}
                      <Icon className="relative z-10 h-3.5 w-3.5" aria-hidden="true" />
                      <span className="relative z-10">{label}</span>
                    </button>
                  );
                })}
              </div>

              <ul className="mt-5 space-y-2 text-sm text-[#e0dcef]">
                {(watchMode === "youtube"
                  ? [
                      "Official YouTube IFrame Player API on every client.",
                      "Authoritative drift-corrected play, pause & seek.",
                      "Vimeo & Twitch official embeds included.",
                    ]
                  : [
                      "Explicit browser tab/window/screen picker only.",
                      "Adaptive bitrate via LiveKit WebRTC SFU.",
                      "Persistent SHARING LIVE badge and instant stop.",
                    ]
                ).map((item) => (
                  <li key={item} className="flex items-start gap-2">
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

            <div className="lg:col-span-7 px-2 py-2">
              <div
                className={`voxel-frame voxel-glass p-5 ${cardClass} ${
                  watchMode === "youtube" ? "border-purple/60" : "border-cyan/60"
                }`}
              >
                <div className="flex items-center justify-between border-b border-border-subtle pb-3 font-mono text-xs">
                  <span className="inline-flex items-center gap-2 text-ice">
                    <span
                      className={`h-2.5 w-2.5 animate-pixel-shimmer ${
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
                  <motion.div
                    animate={
                      reducedMotion
                        ? undefined
                        : { y: [0, -6, 0] }
                    }
                    transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}
                    className="flex h-14 w-14 items-center justify-center border-2 border-border-strong bg-obsidian"
                  >
                    {watchMode === "youtube" ? (
                      <Play className="h-6 w-6 text-purple" aria-hidden="true" />
                    ) : (
                      <MonitorUp className="h-6 w-6 text-cyan" aria-hidden="true" />
                    )}
                  </motion.div>
                  <p className="mt-4 font-display text-xl font-bold text-ice">
                    {watchMode === "youtube"
                      ? "Synced Watch Theater"
                      : "Live SFU Stream Deck"}
                  </p>
                  <p className="mt-1 font-mono text-xs text-soft">
                    Live chat · room polls · host &amp; co-host roles
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 03 COMMUNITIES */}
        <section
          id="communities"
          className="iso-stage px-5 py-24 sm:px-10 lg:px-14"
        >
          <div className="mx-auto w-full max-w-5xl">
            <Reveal reducedMotion={reducedMotion} className="voxel-glass inline-block border border-border-strong p-5">
              <StatusBadge tone="cyan">03 · COMMUNITIES</StatusBadge>
              <h2 className="mt-3 font-display text-4xl font-bold tracking-tight text-ice">
                Built for crews that outgrow a single call.
              </h2>
            </Reveal>

            <div className="mt-8 grid gap-5 md:grid-cols-3">
              {COMMUNITY_PILLARS.map((pillar, idx) => (
                <Reveal key={pillar.code} reducedMotion={reducedMotion} delay={idx * 0.08}>
                  <div className={`h-full voxel-frame voxel-glass p-6 ${cardClass}`}>
                    <span className="font-mono text-xs font-bold uppercase tracking-widest text-gold">
                      {pillar.code}
                    </span>
                    <h3 className="mt-3 font-display text-2xl font-bold text-ice">
                      {pillar.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#d7d3ee]">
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
          className="iso-stage px-5 py-24 sm:px-10 lg:px-14"
        >
          <div className="mx-auto grid w-full max-w-5xl gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7 grid gap-4 sm:grid-cols-2">
              {[
                { icon: Mic, color: "text-cyan", title: "Voice Lounges", body: "Device diagnostics, mute, echo cancellation & active speaker glow." },
                { icon: Video, color: "text-purple", title: "Opt-In Video", body: "Never auto-enabled. Max 6 active camera feeds subscribed." },
                { icon: Radio, color: "text-pink", title: "Resilient Sync", body: "Automatic ICE restart and live connection-quality telemetry." },
                { icon: ShieldCheck, color: "text-mint", title: "Scoped Tokens", body: "Short-lived server-issued LiveKit JWTs gated by room role." },
              ].map((card, idx) => {
                const Icon = card.icon;
                return (
                  <Reveal key={card.title} reducedMotion={reducedMotion} delay={idx * 0.07}>
                    <div className={`h-full border-2 border-border-strong voxel-glass p-5 ${cardClass}`}>
                      <Icon className={`h-5 w-5 ${card.color}`} aria-hidden="true" />
                      <h3 className="mt-3 font-display text-xl font-bold text-ice">
                        {card.title}
                      </h3>
                      <p className="mt-1.5 text-sm text-[#d7d3ee]">{card.body}</p>
                    </div>
                  </Reveal>
                );
              })}
            </div>

            <Reveal reducedMotion={reducedMotion} className="voxel-glass lg:col-span-5 border border-border-strong p-6">
              <StatusBadge tone="pink">04 · VOICE &amp; SHARE</StatusBadge>
              <h2 className="mt-4 font-display text-4xl font-bold tracking-tight text-ice">
                Honest real-time engineering.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#d7d3ee]">
                No fake zero-lag claims and no full-mesh bottlenecks. VYBORA
                pairs LiveKit SFU forwarding with adaptive quality and selective
                camera subscriptions.
              </p>
            </Reveal>
          </div>
        </section>

        {/* 05 DISCOVERY */}
        <section
          id="discover"
          className="iso-stage px-5 py-24 sm:px-10 lg:px-14"
        >
          <div className="mx-auto w-full max-w-5xl">
            <div className="voxel-glass flex flex-col gap-5 border border-border-strong p-6 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <StatusBadge tone="neutral">
                  <Compass className="h-3 w-3" aria-hidden="true" />
                  05 · DISCOVER
                </StatusBadge>
                <h2 className="mt-3 font-display text-4xl font-bold tracking-tight text-ice">
                  Public worlds. Private rooms stay private.
                </h2>
              </div>

              <div role="group" aria-label="Filter concept rooms" className="flex flex-wrap gap-1.5">
                {ROOM_FILTERS.map((cat) => {
                  const active = roomFilter === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setRoomFilter(cat)}
                      aria-pressed={active}
                      className={`relative border px-3 py-1.5 font-mono text-xs transition-colors ${
                        active
                          ? "border-cyan text-cyan font-bold"
                          : "border-border-subtle bg-void/70 text-soft hover:text-ice"
                      }`}
                    >
                      {active ? (
                        <motion.span
                          layoutId="room-filter-indicator"
                          className="absolute inset-0 bg-cyan/15"
                          transition={{ type: "spring", stiffness: 380, damping: 32 }}
                        />
                      ) : null}
                      <span className="relative z-10">{cat}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-8">
              {filteredRooms.length === 0 ? (
                <div className="voxel-glass">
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
                </div>
              ) : (
                <div className="grid gap-5 md:grid-cols-3">
                  {filteredRooms.map((room, idx) => (
                    <Reveal key={room.id} reducedMotion={reducedMotion} delay={idx * 0.08}>
                      <article
                        className={`flex h-full flex-col justify-between voxel-frame voxel-glass p-6 ${cardClass}`}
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
                          <p className="mt-2 text-sm text-[#d7d3ee]">{room.description}</p>
                        </div>
                        <div className="mt-5 flex items-center justify-between border-t border-border-subtle pt-4 font-mono text-xs text-soft">
                          <span className="inline-flex items-center gap-1.5">
                            <Users className="h-3.5 w-3.5" aria-hidden="true" />
                            {room.visibility}
                          </span>
                          <span>{room.category}</span>
                        </div>
                      </article>
                    </Reveal>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Closing Portal CTA */}
        <section className="px-5 py-24 text-center sm:px-10">
          <div className="mx-auto max-w-2xl voxel-frame voxel-glass p-10">
            <motion.div
              animate={reducedMotion ? undefined : { rotate: [0, 4, 0, -4, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
              className="mx-auto flex h-16 w-16 items-center justify-center border-2 border-purple/60 bg-obsidian"
            >
              <VyboraMark size={40} />
            </motion.div>
            <h2 className="mt-6 font-display text-4xl sm:text-5xl font-bold text-ice">
              Ready to step inside?
            </h2>
            <p className="mx-auto mt-3 max-w-md text-sm text-[#d7d3ee]">
              Create your VYBORA identity to join synchronized watch rooms,
              communities, voice lounges, and Virtual Cinema nights.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              {isAuthenticated ? (
                <ButtonLink href="/dashboard" variant="primary" size="lg">
                  Go to Dashboard
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </ButtonLink>
              ) : (
                <>
                  <ButtonLink href="/signup" variant="primary" size="lg">
                    Sign up to Enter
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </ButtonLink>
                  <ButtonLink
                    href="/login?next=/dashboard&reason=auth_required"
                    variant="secondary"
                    size="lg"
                  >
                    Sign in
                  </ButtonLink>
                </>
              )}
            </div>
          </div>
        </section>

        <div className="bg-void/90 backdrop-blur-sm">
          <MarketingFooter />
        </div>
      </main>
    </div>
  );
}
