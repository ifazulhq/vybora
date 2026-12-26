"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import {
  Bell,
  Bookmark,
  Calendar,
  Compass,
  Hash,
  Home,
  LogOut,
  Menu,
  MessageSquare,
  Settings,
  Tv,
  Users,
  X,
} from "lucide-react";
import { signOutAction } from "@/features/auth/actions";
import { VyboraWordmark } from "@/components/brand/VyboraLogo";
import { VoxelRouteTransition } from "@/components/navigation/VoxelRouteTransition";
import { SoundToggleButton } from "@/components/audio/SoundToggleButton";
import { UserAvatar } from "@/components/profile/UserAvatar";
import { SidebarVoxelBackdrop } from "@/three/scenes/SidebarVoxelBackdrop";
import type { ProfileStatus } from "@/types/database";

interface PlatformShellProps {
  displayName: string;
  username: string | null;
  email: string;
  status: ProfileStatus;
  avatarUrl?: string | null;
  unreadNotifications?: number;
  children: React.ReactNode;
}

type NavAccent = "purple" | "cyan" | "gold" | "mint" | "pink";

const NAV_GROUPS = [
  {
    group: "Portal",
    items: [
      { href: "/dashboard", label: "Home", icon: Home, accent: "purple" as NavAccent },
      { href: "/discover", label: "Discover", icon: Compass, accent: "cyan" as NavAccent },
    ],
  },
  {
    group: "Theater",
    items: [
      { href: "/rooms", label: "Watch Rooms", icon: Tv, accent: "purple" as NavAccent },
      { href: "/watchlists", label: "Watchlists", icon: Bookmark, accent: "pink" as NavAccent },
      { href: "/events", label: "Events", icon: Calendar, accent: "cyan" as NavAccent },
    ],
  },
  {
    group: "Crew",
    items: [
      { href: "/communities", label: "Communities", icon: Hash, accent: "gold" as NavAccent },
      { href: "/friends", label: "Friends", icon: Users, accent: "mint" as NavAccent },
      { href: "/messages", label: "Messages", icon: MessageSquare, accent: "pink" as NavAccent },
    ],
  },
  {
    group: "System",
    items: [
      { href: "/notifications", label: "Notifications", icon: Bell, accent: "gold" as NavAccent },
      { href: "/settings", label: "Settings", icon: Settings, accent: "mint" as NavAccent },
    ],
  },
] as const;

const ACCENT_STYLE: Record<
  NavAccent,
  { color: string; bg: string; border: string; icon: string }
> = {
  purple: {
    color: "#914CFF",
    bg: "bg-purple/22",
    border: "border-purple/70",
    icon: "text-purple",
  },
  cyan: {
    color: "#00D5FF",
    bg: "bg-cyan/18",
    border: "border-cyan/70",
    icon: "text-cyan",
  },
  gold: {
    color: "#FFD23F",
    bg: "bg-gold/18",
    border: "border-gold/70",
    icon: "text-gold",
  },
  mint: {
    color: "#2CE59B",
    bg: "bg-mint/18",
    border: "border-mint/70",
    icon: "text-mint",
  },
  pink: {
    color: "#FF4FC8",
    bg: "bg-pink/18",
    border: "border-pink/70",
    icon: "text-pink",
  },
};

const STATUS_DOT: Record<ProfileStatus, string> = {
  online: "bg-mint",
  idle: "bg-gold",
  dnd: "bg-danger",
  offline: "bg-soft",
};

function SidebarContent({
  displayName,
  username,
  email,
  status,
  avatarUrl,
  activePath,
  unreadNotifications,
  onSelectRoute,
  onNavigate,
}: {
  displayName: string;
  username: string | null;
  email: string;
  status: ProfileStatus;
  avatarUrl: string | null;
  activePath: string;
  unreadNotifications: number;
  onSelectRoute: (href: string) => void;
  onNavigate?: () => void;
}) {
  return (
    <div className="relative flex h-full flex-col justify-between overflow-hidden">
      {/* Dedicated animated 3D floating voxel background — clearly distinct from pages! */}
      <SidebarVoxelBackdrop />

      {/* Animated vertical neon conduit seam separating sidebar from workspace */}
      <div
        aria-hidden="true"
        className="voxel-conduit-seam pointer-events-none absolute right-0 top-0 bottom-0 z-20 w-[2px] opacity-85"
      />

      <div className="relative z-10 flex flex-1 flex-col overflow-y-auto px-3.5 py-3.5">
        {/* Framed VYBORA portal badge linking back to live 3D features */}
        <Link
          href="/?entered=true#statement"
          onClick={onNavigate}
          title="Return to VYBORA 3D features"
          className="group inline-flex items-center justify-between border-2 border-[#48446b] bg-void/85 px-3 py-2 backdrop-blur-xs transition-all duration-200 hover:border-cyan hover:shadow-[4px_4px_0_0_rgba(0,213,255,0.3)]"
        >
          <VyboraWordmark size="sm" showTagline />
          <span
            aria-hidden="true"
            className="h-2 w-2 bg-cyan animate-pixel-shimmer opacity-85 group-hover:opacity-100"
          />
        </Link>

        {/* Grouped tactile voxel navigation slots (compact so all 10 fit comfortably) */}
        <nav aria-label="Platform" className="mt-4 space-y-3">
          {NAV_GROUPS.map((section) => (
            <div key={section.group} className="space-y-1">
              <p className="flex items-center gap-2 px-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-ice/55">
                <span className="h-1 w-2 bg-cyan/50" aria-hidden="true" />
                {section.group}
              </p>

              <div className="space-y-0.5">
                {section.items.map((item) => {
                  const active =
                    activePath === item.href ||
                    (item.href !== "/dashboard" &&
                      activePath.startsWith(`${item.href}/`));
                  const Icon = item.icon;
                  const style = ACCENT_STYLE[item.accent];
                  const showBadge =
                    item.href === "/notifications" && unreadNotifications > 0;

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => {
                        onSelectRoute(item.href);
                        onNavigate?.();
                      }}
                      className={`group relative flex items-center justify-between gap-2 px-2 py-1.5 text-[13px] font-mono font-medium transition-transform duration-100 hover:translate-x-1 ${
                        active ? "text-ice" : "text-ice/75 hover:text-ice"
                      }`}
                    >
                      {/* Instant sliding active voxel inventory slot */}
                      {active ? (
                        <motion.span
                          layoutId="voxel-nav-active"
                          transition={{
                            type: "spring",
                            stiffness: 520,
                            damping: 32,
                          }}
                          className={`absolute inset-0 border-2 backdrop-blur-xs ${style.bg} ${style.border}`}
                          style={{
                            boxShadow: `3px 3px 0 0 rgba(8,8,16,0.9), 0 0 18px -6px ${style.color}`,
                          }}
                        >
                          <span
                            className="absolute left-0 top-0 h-1.5 w-1.5"
                            style={{ backgroundColor: style.color }}
                          />
                          <span
                            className="absolute bottom-0 right-0 h-1.5 w-1.5"
                            style={{ backgroundColor: style.color }}
                          />
                        </motion.span>
                      ) : (
                        <span className="absolute inset-0 border border-transparent bg-transparent transition-colors group-hover:border-ice/15 group-hover:bg-void/45" />
                      )}

                      <span className="relative z-10 flex items-center gap-2.5">
                        <span
                          className={`flex h-6 w-6 items-center justify-center border transition-colors ${
                            active
                              ? `${style.border} bg-void/85 ${style.icon}`
                              : "border-ice/12 bg-void/55 text-soft group-hover:text-ice"
                          }`}
                        >
                          <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        </span>
                        <span className={active ? "font-bold tracking-wide" : "tracking-wide"}>
                          {item.label}
                        </span>
                      </span>

                      <span className="relative z-10 flex items-center gap-1.5">
                        {showBadge ? (
                          <span className="bg-gold px-1.5 py-0.5 font-mono text-[10px] font-bold text-void">
                            {unreadNotifications > 99 ? "99+" : unreadNotifications}
                          </span>
                        ) : active ? (
                          <span
                            aria-hidden="true"
                            className="font-mono text-xs font-bold"
                            style={{ color: style.color }}
                          >
                            ▸
                          </span>
                        ) : null}
                      </span>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
      </div>

      {/* Bottom sound control + framed voxel user dock */}
      <div className="relative z-10 space-y-2.5 border-t border-ice/12 bg-void/80 p-3 backdrop-blur-xs">
        <SoundToggleButton variant="panel" />
        <div className="flex items-center gap-2.5 border border-ice/20 bg-space/90 px-2.5 py-2">
          <div className="relative shrink-0">
            <UserAvatar
              src={avatarUrl}
              name={displayName || email}
              size="sm"
            />
            <span
              className={`absolute -bottom-1 -right-1 h-2.5 w-2.5 border-2 border-void ${STATUS_DOT[status]}`}
              aria-label={`Status: ${status}`}
            />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate font-mono text-xs font-bold text-ice">
              {displayName || "Explorer"}
            </p>
            <p className="truncate font-mono text-[10px] text-soft">
              {username ? `@${username}` : email}
            </p>
          </div>
          <form action={signOutAction}>
            <button
              type="submit"
              title="Sign out"
              aria-label="Sign out"
              className="inline-flex h-8 w-8 items-center justify-center border border-border-subtle bg-void text-soft transition-colors hover:border-danger/60 hover:bg-danger/15 hover:text-danger"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export function PlatformShell({
  displayName,
  username,
  email,
  status,
  avatarUrl = null,
  unreadNotifications = 0,
  children,
}: PlatformShellProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  // Instant click-triggered state so shutter & active slot react in 0ms
  const [pendingNav, setPendingNav] = useState<{
    href: string;
    lastPathname: string;
    tick: number;
  }>({
    href: pathname,
    lastPathname: pathname,
    tick: 0,
  });

  // Clear pending target as soon as Next.js completes navigation
  const activePath =
    pendingNav.lastPathname === pathname ? pendingNav.href : pathname;

  const handleSelectRoute = (href: string) => {
    setPendingNav((prev) => ({
      href,
      lastPathname: pathname,
      tick: prev.tick + 1,
    }));
  };

  const transitionKey = `${activePath}-${pendingNav.tick}`;

  return (
    <div className="dot-matrix-bg min-h-screen bg-void text-ice flex">
      <aside className="hidden w-64 shrink-0 md:block">
        <div className="sticky top-0 h-screen">
          <SidebarContent
            displayName={displayName}
            username={username}
            email={email}
            status={status}
            avatarUrl={avatarUrl}
            activePath={activePath}
            unreadNotifications={unreadNotifications}
            onSelectRoute={handleSelectRoute}
          />
        </div>
      </aside>

      {mobileOpen ? (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div className="w-72 max-w-[82vw]">
            <SidebarContent
              displayName={displayName}
              username={username}
              email={email}
              status={status}
              avatarUrl={avatarUrl}
              activePath={activePath}
              unreadNotifications={unreadNotifications}
              onSelectRoute={handleSelectRoute}
              onNavigate={() => setMobileOpen(false)}
            />
          </div>
          <button
            type="button"
            aria-label="Close sidebar"
            className="flex-1 bg-void/70 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
        </div>
      ) : null}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-border-subtle bg-space/90 px-4 backdrop-blur-md md:hidden">
          <Link href="/?entered=true#statement" aria-label="Back to VYBORA features">
            <VyboraWordmark size="sm" />
          </Link>
          <div className="flex items-center gap-2">
            <SoundToggleButton variant="compact" />
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              className="inline-flex h-9 w-9 items-center justify-center border border-border-strong bg-void text-ice"
            >
              {mobileOpen ? (
                <X className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Menu className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </header>

        <main id="main-content" className="mx-auto w-full max-w-6xl flex-1 p-5 sm:p-8">
          <VoxelRouteTransition pathname={activePath} transitionKey={transitionKey}>
            {children}
          </VoxelRouteTransition>
        </main>
      </div>
    </div>
  );
}
