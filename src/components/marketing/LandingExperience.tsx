"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  Mic,
  MonitorUp,
  Play,
  Radio,
  ShieldCheck,
  Users,
  Video,
} from "lucide-react";
import {
  BRAND,
  COMMUNITY_PILLARS,
  CONCEPT_ROOMS,
} from "@/config/brand";
import { useAmbientSound } from "@/hooks/useAmbientSound";
import { useMotionPreference } from "@/hooks/useMotionPreference";
import { MarketingHeader } from "@/components/navigation/MarketingHeader";
import { MarketingFooter } from "@/components/marketing/MarketingFooter";
import { NeonNexusViewport } from "@/three/scenes/NeonNexusViewport";
import { ButtonLink } from "@/components/ui/Button";
import { EmptyState, StatusBadge } from "@/components/ui/StatePatterns";
import { VyboraMark } from "@/components/brand/VyboraLogo";

type WatchMode = "youtube" | "screenshare";
type RoomFilter = "All" | "Cinema" | "Creative" | "Hangout" | "Music";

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
  if (reducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function LandingExperience() {
  const { reducedMotion, toggleReducedMotion } = useMotionPreference();
  const { enabled: soundEnabled, volume, supported, toggleSound, setVolume } =
    useAmbientSound();

  const [watchMode, setWatchMode] = useState<WatchMode>("youtube");
  const [roomFilter, setRoomFilter] = useState<RoomFilter>("All");

  const filteredRooms =
    roomFilter === "All"
      ? CONCEPT_ROOMS
      : CONCEPT_ROOMS.filter((room) => room.category === roomFilter);

  return (
    <div className="min-h-screen bg-void text-ice">
      <MarketingHeader
        reducedMotion={reducedMotion}
        onToggleReducedMotion={toggleReducedMotion}
        soundEnabled={soundEnabled}
        soundSupported={supported}
        soundVolume={volume}
        onToggleSound={() => void toggleSound()}
        onVolumeChange={setVolume}
      />

      <main id="main-content">
        {/* 1. HERO — Neon Nexus voxel city & glowing V-portal */}
        <section
          aria-label="Hero"
          className="relative isolate flex min-h-[calc(100vh-4rem)] items-center overflow-hidden border-b border-border-subtle"
        >
          {/* Lazy-loaded 3D viewport with WebGL & reduced-motion fallback */}
          <div className="absolute inset-0 -z-10">
            <NeonNexusViewport reducedMotion={reducedMotion} />
          </div>

          {/* Readability gradient overlay */}
          <div
            className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-b from-void/55 via-void/35 to-void"
            aria-hidden="true"
          />

          <div className="mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <div className="mb-5 flex flex-wrap items-center gap-2">
                <StatusBadge tone="cyan">
                  <span className="h-1.5 w-1.5 rounded-full bg-cyan" />
                  {BRAND.world.toUpperCase()}
                </StatusBadge>
                <StatusBadge tone="purple">Phase 1 · Design &amp; World</StatusBadge>
              </div>

              <h1 className="font-display text-4xl font-bold tracking-tight text-ice sm:text-6xl lg:text-7xl leading-[1.03]">
                {BRAND.tagline}
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-[#d7d3ee] sm:text-lg">
                {BRAND.description} Step inside watch rooms, build communities,
                and talk in real time — designed for clarity and togetherness.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <ButtonLink href="/signup" variant="primary" size="lg">
                  Create your portal
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </ButtonLink>
                <ButtonLink href="#watch" variant="secondary" size="lg">
                  Explore Neon Nexus
                </ButtonLink>
              </div>

              <dl className="mt-10 grid grid-cols-2 gap-4 border-t border-border-strong/60 pt-6 sm:grid-cols-3">
                <div>
                  <dt className="font-mono text-[11px] uppercase tracking-wider text-soft">
                    Watch Mode
                  </dt>
                  <dd className="mt-1 text-sm font-medium text-ice">
                    Official YouTube Sync
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-[11px] uppercase tracking-wider text-soft">
                    Media Layer
                  </dt>
                  <dd className="mt-1 text-sm font-medium text-ice">
                    WebRTC SFU (LiveKit)
                  </dd>
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <dt className="font-mono text-[11px] uppercase tracking-wider text-soft">
                    Room Target
                  </dt>
                  <dd className="mt-1 text-sm font-medium text-ice">
                    Up to 100* participants
                  </dd>
                </div>
              </dl>
              <p className="mt-3 font-mono text-[11px] text-soft/80">
                *Architectural target validated via load testing in Phase 5 — never
                a zero-latency guarantee.
              </p>
            </div>
          </div>
        </section>

        {/* 2. WATCH TOGETHER — Honest separation of YouTube embed vs Screen Share */}
        <section
          id="watch"
          className="border-b border-border-subtle bg-void py-20 sm:py-28"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Reveal reducedMotion={reducedMotion}>
              <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
                <div className="lg:col-span-5">
                  <StatusBadge tone="purple">Watch Together</StatusBadge>
                  <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-ice sm:text-4xl">
                    Two clear media modes. Zero confusion.
                  </h2>
                  <p className="mt-4 text-sm leading-relaxed text-soft sm:text-base">
                    Every watch room clearly distinguishes between client-side
                    synchronized embeds and live WebRTC screen sharing. No
                    re-streaming, no DRM bypasses, and transparent sync status.
                  </p>

                  {/* Interactive mode selector */}
                  <div
                    role="tablist"
                    aria-label="Watch mode comparison"
                    className="mt-7 inline-flex rounded-xl border border-border-strong bg-space p-1"
                  >
                    <button
                      role="tab"
                      type="button"
                      aria-selected={watchMode === "youtube"}
                      onClick={() => setWatchMode("youtube")}
                      className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-medium transition-colors sm:text-sm ${
                        watchMode === "youtube"
                          ? "bg-purple text-ice"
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
                      className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-medium transition-colors sm:text-sm ${
                        watchMode === "screenshare"
                          ? "bg-cyan/20 text-cyan"
                          : "text-soft hover:text-ice"
                      }`}
                    >
                      <MonitorUp className="h-3.5 w-3.5" aria-hidden="true" />
                      Screen Share
                    </button>
                  </div>

                  <ul className="mt-6 space-y-2.5 text-sm text-[#d7d3ee]">
                    {watchMode === "youtube" ? (
                      <>
                        <li className="flex items-start gap-2.5">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-purple" aria-hidden="true" />
                          Uses the official YouTube IFrame Player API per viewer.
                        </li>
                        <li className="flex items-start gap-2.5">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-purple" aria-hidden="true" />
                          Authoritative room state keeps play, pause, and seek aligned.
                        </li>
                        <li className="flex items-start gap-2.5">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-purple" aria-hidden="true" />
                          Surfaces clear notices when embedding is disabled or restricted.
                        </li>
                      </>
                    ) : (
                      <>
                        <li className="flex items-start gap-2.5">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-cyan" aria-hidden="true" />
                          Starts only after an explicit browser capture gesture.
                        </li>
                        <li className="flex items-start gap-2.5">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-cyan" aria-hidden="true" />
                          Forwarded via an SFU with adaptive bitrate and reconnect logic.
                        </li>
                        <li className="flex items-start gap-2.5">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-cyan" aria-hidden="true" />
                          Persistent sharing indicator with one-click stop control.
                        </li>
                      </>
                    )}
                  </ul>
                </div>

                {/* Focused room preview frame */}
                <div className="lg:col-span-7">
                  <div
                    className={`rounded-2xl border bg-space p-4 sm:p-5 transition-shadow ${
                      watchMode === "youtube"
                        ? "border-purple/40 portal-glow"
                        : "border-cyan/40 cyan-edge"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3 border-b border-border-subtle pb-3">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className={`h-2 w-2 rounded-full ${
                            watchMode === "youtube" ? "bg-purple" : "bg-cyan"
                          }`}
                        />
                        <span className="truncate font-mono text-xs text-ice">
                          {watchMode === "youtube"
                            ? "MODE: EMBEDDED YOUTUBE SYNC"
                            : "MODE: WEBRTC SFU SCREEN SHARE"}
                        </span>
                      </div>
                      <span className="font-mono text-[11px] text-soft">
                        CONCEPT UI
                      </span>
                    </div>

                    <div className="mt-4 grid gap-4 sm:grid-cols-12">
                      <div className="sm:col-span-8 relative aspect-video overflow-hidden rounded-xl border border-border-subtle bg-void">
                        <div
                          className="absolute inset-0"
                          style={{
                            background:
                              watchMode === "youtube"
                                ? "radial-gradient(circle at 45% 40%, rgba(145,76,255,0.28), rgba(8,8,16,0.95) 75%)"
                                : "radial-gradient(circle at 55% 40%, rgba(0,213,255,0.26), rgba(8,8,16,0.95) 75%)",
                          }}
                        />
                        <div className="nexus-grid absolute inset-0 opacity-40" />
                        <div className="relative flex h-full flex-col items-center justify-center p-4 text-center">
                          <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-border-strong bg-obsidian/90">
                            {watchMode === "youtube" ? (
                              <Play className="h-5 w-5 text-purple" aria-hidden="true" />
                            ) : (
                              <MonitorUp className="h-5 w-5 text-cyan" aria-hidden="true" />
                            )}
                          </div>
                          <p className="mt-3 font-display text-sm font-semibold text-ice">
                            {watchMode === "youtube"
                              ? "Official IFrame Player Surface"
                              : "Host Tab / Window / Screen Stream"}
                          </p>
                          <p className="mt-1 max-w-xs font-mono text-[11px] text-soft">
                            {watchMode === "youtube"
                              ? "Synced state: play · pause · seek · drift correction"
                              : "Adaptive resolution · explicit stop control"}
                          </p>
                        </div>
                      </div>

                      <div className="sm:col-span-4 flex flex-col justify-between gap-3 rounded-xl border border-border-subtle bg-void/70 p-3">
                        <div className="space-y-2">
                          <p className="font-mono text-[10px] uppercase tracking-widest text-soft">
                            Room Panel
                          </p>
                          <div className="rounded-lg bg-obsidian px-2.5 py-2 text-xs text-ice">
                            <span className="text-cyan font-mono">HOST</span>{" "}
                            controls playback &amp; lock state
                          </div>
                          <div className="rounded-lg bg-obsidian px-2.5 py-2 text-xs text-soft">
                            Persistent chat, reactions, and quick report action
                          </div>
                        </div>
                        <div className="flex items-center justify-between border-t border-border-subtle pt-2.5 font-mono text-[10px] text-soft">
                          <span>SYNC</span>
                          <span className="text-success">AUTHORITATIVE</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* 3. COMMUNITIES — Structured spaces with roles and safety */}
        <section
          id="communities"
          className="border-b border-border-subtle bg-space/35 py-20 sm:py-28"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Reveal reducedMotion={reducedMotion}>
              <div className="max-w-2xl">
                <StatusBadge tone="cyan">Communities</StatusBadge>
                <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-ice sm:text-4xl">
                  Built for groups that outgrow a single call.
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-soft sm:text-base">
                  Organize friends and communities with dedicated text, voice,
                  and watch channels — backed by server-enforced roles, invite
                  controls, and moderation tools.
                </p>
              </div>
            </Reveal>

            <div className="mt-10 grid gap-5 md:grid-cols-3">
              {COMMUNITY_PILLARS.map((pillar, idx) => (
                <Reveal
                  key={pillar.code}
                  reducedMotion={reducedMotion}
                  delay={idx * 0.08}
                  className="rounded-2xl border border-border-subtle bg-space p-6 transition-colors hover:border-border-purple"
                >
                  <span className="font-mono text-[11px] uppercase tracking-widest text-cyan">
                    {pillar.code}
                  </span>
                  <h3 className="mt-3 font-display text-lg font-semibold text-ice">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-soft">
                    {pillar.detail}
                  </p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* 4. COMMUNICATION — Voice, Video & SFU Reliability */}
        <section
          id="communicate"
          className="border-b border-border-subtle bg-void py-20 sm:py-28"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Reveal reducedMotion={reducedMotion}>
              <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
                <div className="lg:col-span-6 order-2 lg:order-1 grid gap-4 sm:grid-cols-2">
                  <div className="rounded-2xl border border-border-subtle bg-space p-5">
                    <Mic className="h-5 w-5 text-cyan" aria-hidden="true" />
                    <h3 className="mt-3 font-display text-base font-semibold text-ice">
                      Voice Channels
                    </h3>
                    <p className="mt-1.5 text-sm text-soft">
                      Device selection, active-speaker focus, mute, and
                      per-user volume controls.
                    </p>
                  </div>
                  <div className="rounded-2xl border border-border-subtle bg-space p-5">
                    <Video className="h-5 w-5 text-purple" aria-hidden="true" />
                    <h3 className="mt-3 font-display text-base font-semibold text-ice">
                      Opt-in Video
                    </h3>
                    <p className="mt-1.5 text-sm text-soft">
                      Never auto-enabled. Selective subscriptions keep large
                      rooms responsive.
                    </p>
                  </div>
                  <div className="rounded-2xl border border-border-subtle bg-space p-5">
                    <Radio className="h-5 w-5 text-pink" aria-hidden="true" />
                    <h3 className="mt-3 font-display text-base font-semibold text-ice">
                      Resilient Reconnect
                    </h3>
                    <p className="mt-1.5 text-sm text-soft">
                      ICE restart, exponential backoff, and visible network
                      quality indicators.
                    </p>
                  </div>
                  <div className="rounded-2xl border border-border-subtle bg-space p-5">
                    <ShieldCheck className="h-5 w-5 text-success" aria-hidden="true" />
                    <h3 className="mt-3 font-display text-base font-semibold text-ice">
                      Short-lived Tokens
                    </h3>
                    <p className="mt-1.5 text-sm text-soft">
                      Server-issued SFU tokens scoped to room identity and
                      participant role.
                    </p>
                  </div>
                </div>

                <div className="lg:col-span-6 order-1 lg:order-2">
                  <StatusBadge tone="pink">Voice &amp; Share</StatusBadge>
                  <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-ice sm:text-4xl">
                    Honest real-time engineering.
                  </h2>
                  <p className="mt-4 text-sm leading-relaxed text-soft sm:text-base">
                    No full-mesh bottlenecks for big watch parties and no fake
                    &ldquo;zero lag&rdquo; promises. VYBORA uses an SFU
                    architecture with adaptive quality, selective camera
                    subscriptions, and progressive load testing.
                  </p>
                  <div className="mt-6 rounded-xl border border-border-subtle bg-obsidian/70 p-4 font-mono text-xs text-soft">
                    <p className="text-ice font-medium">
                      Large-room design rule
                    </p>
                    <p className="mt-1.5 leading-relaxed">
                      Up to 100 participants is a load-tested target — not 100
                      simultaneous full-resolution cameras. Active speakers and
                      the primary watch surface always take priority.
                    </p>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* 5. DISCOVERY — Concept previews with real interactive category filter */}
        <section
          id="discover"
          className="border-b border-border-subtle bg-space/35 py-20 sm:py-28"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Reveal reducedMotion={reducedMotion}>
              <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
                <div className="max-w-xl">
                  <StatusBadge tone="neutral">
                    <Compass className="h-3 w-3" aria-hidden="true" />
                    Discovery Preview
                  </StatusBadge>
                  <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-ice sm:text-4xl">
                    Find public spaces. Keep private rooms private.
                  </h2>
                  <p className="mt-3 text-sm text-soft">
                    Concept preview cards illustrating room categories. Live
                    discovery, search, and RSVP events arrive in Phase 7.
                  </p>
                </div>

                <div
                  role="group"
                  aria-label="Filter concept rooms by category"
                  className="flex flex-wrap gap-1.5"
                >
                  {ROOM_FILTERS.map((category) => (
                    <button
                      key={category}
                      type="button"
                      onClick={() => setRoomFilter(category)}
                      aria-pressed={roomFilter === category}
                      className={`rounded-lg border px-3 py-1.5 font-mono text-xs transition-colors ${
                        roomFilter === category
                          ? "border-cyan/50 bg-cyan/15 text-cyan"
                          : "border-border-subtle bg-space text-soft hover:text-ice"
                      }`}
                    >
                      {category}
                    </button>
                  ))}
                </div>
              </div>
            </Reveal>

            <div className="mt-8">
              {filteredRooms.length === 0 ? (
                <EmptyState
                  title={`No ${roomFilter} concept previews yet`}
                  description="Live community-created rooms and scheduled events will appear here once discovery ships in Phase 7."
                  action={
                    <button
                      type="button"
                      onClick={() => setRoomFilter("All")}
                      className="rounded-lg border border-border-strong bg-obsidian px-4 py-2 text-xs font-medium text-ice transition-colors hover:bg-surface-elevated"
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
                      className="flex flex-col justify-between rounded-2xl border border-border-subtle bg-space p-6 transition-colors hover:border-border-strong"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-[11px] text-soft">
                            {room.id} · CONCEPT
                          </span>
                          <StatusBadge tone={room.accent}>{room.mode}</StatusBadge>
                        </div>
                        <h3 className="mt-4 font-display text-lg font-semibold text-ice">
                          {room.title}
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-soft">
                          {room.description}
                        </p>
                      </div>

                      <div className="mt-5 flex items-center justify-between border-t border-border-subtle pt-4 font-mono text-[11px] text-soft">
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

        {/* 6. CLOSING PORTAL CTA */}
        <section aria-label="Get started" className="relative overflow-hidden py-24 sm:py-32">
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse 50% 60% at 50% 50%, rgba(145,76,255,0.2) 0%, rgba(0,213,255,0.08) 45%, transparent 78%)",
            }}
            aria-hidden="true"
          />
          <div className="relative mx-auto max-w-3xl px-4 text-center sm:px-6 lg:px-8">
            <Reveal reducedMotion={reducedMotion}>
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-purple/40 bg-obsidian portal-glow">
                <VyboraMark size={40} />
              </div>
              <h2 className="mt-7 font-display text-3xl font-bold tracking-tight text-ice sm:text-5xl">
                Ready to step through the portal?
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-soft sm:text-base">
                Explore the Phase 1 auth shells now. Real accounts, profiles,
                communities, and watch rooms roll out phase by phase.
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <ButtonLink href="/signup" variant="primary" size="lg">
                  Preview sign up
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </ButtonLink>
                <ButtonLink href="/login" variant="secondary" size="lg">
                  Preview sign in
                </ButtonLink>
              </div>
            </Reveal>
          </div>
        </section>
      </main>

      <MarketingFooter />
    </div>
  );
}
