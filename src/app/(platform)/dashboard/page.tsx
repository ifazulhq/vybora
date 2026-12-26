import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Bookmark,
  Calendar,
  CheckCircle2,
  Compass,
  Hash,
  MessageSquare,
  Settings,
  Sparkles,
  Tv,
  Users,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { StatusBadge } from "@/components/ui/StatePatterns";
import { VoxelPulseBanner } from "@/components/brand/VoxelPulseBanner";
import { UserAvatar } from "@/components/profile/UserAvatar";
import { VoxelTiltCard, type VoxelAccent } from "@/components/ui/VoxelTiltCard";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Your VYBORA Neon Nexus command center.",
};

const QUICK_LAUNCH: ReadonlyArray<{
  href: string;
  label: string;
  detail: string;
  icon: typeof Tv;
  accent: VoxelAccent;
  iconColor: string;
  dot: string;
}> = [
  {
    href: "/rooms",
    label: "Watch Rooms",
    detail: "YouTube sync, Vimeo/Twitch embeds & 3D Cinema",
    icon: Tv,
    accent: "purple",
    iconColor: "text-purple",
    dot: "bg-purple",
  },
  {
    href: "/discover",
    label: "Discover",
    detail: "Browse public watch rooms and communities",
    icon: Compass,
    accent: "cyan",
    iconColor: "text-cyan",
    dot: "bg-cyan",
  },
  {
    href: "/communities",
    label: "Communities",
    detail: "Text, voice & watch channels with roles",
    icon: Hash,
    accent: "gold",
    iconColor: "text-gold",
    dot: "bg-gold",
  },
  {
    href: "/friends",
    label: "Friends",
    detail: "Requests, online status & block controls",
    icon: Users,
    accent: "mint",
    iconColor: "text-mint",
    dot: "bg-mint",
  },
  {
    href: "/messages",
    label: "Messages",
    detail: "Persistent DMs & group chat with reactions",
    icon: MessageSquare,
    accent: "pink",
    iconColor: "text-pink",
    dot: "bg-pink",
  },
  {
    href: "/watchlists",
    label: "Watchlists",
    detail: "Save YouTube queues for movie nights",
    icon: Bookmark,
    accent: "purple",
    iconColor: "text-purple",
    dot: "bg-purple",
  },
  {
    href: "/events",
    label: "Events",
    detail: "Schedule watch parties & track RSVPs",
    icon: Calendar,
    accent: "cyan",
    iconColor: "text-cyan",
    dot: "bg-cyan",
  },
];

export default async function DashboardPage() {
  const supabase = await createClient();
  if (!supabase) return null;

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select(
      "username, display_name, bio, avatar_url, status, profile_visibility, activity_visibility, presence_visible, onboarding_completed"
    )
    .eq("id", user.id)
    .maybeSingle();

  const needsOnboarding = !profile?.username || !profile.onboarding_completed;

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex items-start gap-4">
          <Link
            href="/settings"
            title="Change profile picture or avatar"
            className="hidden sm:block transition-transform duration-150 hover:-translate-y-0.5"
          >
            <UserAvatar
              src={profile?.avatar_url ?? null}
              name={profile?.display_name || user.email?.split("@")[0] || "Explorer"}
              size="lg"
              className="border-cyan/60 shadow-[4px_4px_0_0_rgba(0,213,255,0.22)]"
            />
          </Link>
          <div>
            <StatusBadge tone="cyan">
              <span className="h-1.5 w-1.5 bg-mint animate-pixel-shimmer" />
              Neon Nexus · Online
            </StatusBadge>
            <h1 className="mt-3 font-display text-4xl font-bold tracking-tight text-ice">
              Welcome, {profile?.display_name || user.email?.split("@")[0] || "Explorer"}
            </h1>
            <p className="mt-1.5 text-sm text-soft">
              Your portal identity is synced and secured with Row Level Security.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/?entered=true#statement"
            className="voxel-glass inline-flex items-center gap-2 border border-border-strong px-4 py-2 font-mono text-xs text-cyan transition-colors hover:border-cyan"
          >
            Explore World
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
          <Link
            href="/settings"
            className="voxel-glass inline-flex items-center gap-2 border border-border-strong px-4 py-2 font-mono text-xs text-ice transition-colors hover:border-purple"
          >
            <Settings className="h-3.5 w-3.5" aria-hidden="true" />
            Profile &amp; privacy
          </Link>
        </div>
      </div>

      {/* Onboarding CTA — 3D hover tilt & purple glow */}
      {needsOnboarding ? (
        <VoxelTiltCard accent="purple" voxelFrame>
          <div className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center border border-purple/50 bg-purple/20 text-purple">
                <Sparkles className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-display text-xl font-bold text-ice">
                  Complete your Neon Nexus profile
                </h2>
                <p className="mt-1 text-sm text-soft">
                  Reserve a unique username and choose your privacy defaults before
                  joining communities and watch rooms.
                </p>
              </div>
            </div>
            <Link
              href="/settings"
              className="inline-flex shrink-0 items-center justify-center gap-2 border-2 border-purple/70 bg-purple px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-wider text-ice transition-colors hover:bg-[#a063ff]"
            >
              Set up profile
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </VoxelTiltCard>
      ) : null}

      {/* Account snapshot cards — 3D hover tilt + glowing cursor aura */}
      <div className="grid gap-4 sm:grid-cols-3">
        <VoxelTiltCard accent="purple" className="p-5">
          <div className="flex items-center justify-between">
            <p className="font-mono text-[11px] uppercase tracking-wider text-soft">
              Username
            </p>
            <span className="h-2 w-2 bg-purple" aria-hidden="true" />
          </div>
          <p className="mt-2 font-mono text-base font-semibold text-ice">
            {profile?.username ? `@${profile.username}` : "Not set yet"}
          </p>
        </VoxelTiltCard>

        <VoxelTiltCard accent="cyan" className="p-5">
          <div className="flex items-center justify-between">
            <p className="font-mono text-[11px] uppercase tracking-wider text-soft">
              Profile Visibility
            </p>
            <span className="h-2 w-2 bg-cyan" aria-hidden="true" />
          </div>
          <p className="mt-2 font-mono text-base font-semibold capitalize text-ice">
            {profile?.profile_visibility ?? "public"}
          </p>
        </VoxelTiltCard>

        <VoxelTiltCard accent="mint" className="p-5">
          <div className="flex items-center justify-between">
            <p className="font-mono text-[11px] uppercase tracking-wider text-soft">
              Email Status
            </p>
            <span className="h-2 w-2 bg-mint" aria-hidden="true" />
          </div>
          <p className="mt-2 inline-flex items-center gap-1.5 font-mono text-base font-semibold text-ice">
            {user.email_confirmed_at ? (
              <>
                <CheckCircle2 className="h-4 w-4 text-mint" aria-hidden="true" />
                Verified
              </>
            ) : (
              "Pending confirmation"
            )}
          </p>
        </VoxelTiltCard>
      </div>

      {/* Animated Neon Nexus Signal Strip inside 3D tilt frame */}
      <VoxelTiltCard accent="cyan" voxelFrame>
        <VoxelPulseBanner />
      </VoxelTiltCard>

      {/* Quick-launch portal grid — every card tilts in 3D, glows under cursor, and lifts upward! */}
      <section className="space-y-3">
        <h2 className="font-mono text-xs uppercase tracking-widest text-soft">
          Quick Launch
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {QUICK_LAUNCH.map((item) => {
            const Icon = item.icon;
            return (
              <VoxelTiltCard
                key={item.href}
                href={item.href}
                accent={item.accent}
                className="flex flex-col justify-between p-5"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center border border-border-subtle bg-void/75">
                    <Icon className={`h-5 w-5 ${item.iconColor}`} aria-hidden="true" />
                  </div>
                  <span
                    className={`h-2 w-2 animate-pixel-shimmer ${item.dot}`}
                    aria-hidden="true"
                  />
                </div>
                <div className="mt-4">
                  <h3 className="font-display text-xl font-bold text-ice group-hover:text-cyan transition-colors">
                    {item.label}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-soft">
                    {item.detail}
                  </p>
                </div>
              </VoxelTiltCard>
            );
          })}
        </div>
      </section>
    </div>
  );
}
