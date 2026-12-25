"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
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
import type { ProfileStatus } from "@/types/database";

interface PlatformShellProps {
  displayName: string;
  username: string | null;
  email: string;
  status: ProfileStatus;
  unreadNotifications?: number;
  children: React.ReactNode;
}

const ACTIVE_NAV = [
  { href: "/dashboard", label: "Home", icon: Home },
  { href: "/rooms", label: "Watch Rooms", icon: Tv },
  { href: "/friends", label: "Friends", icon: Users },
  { href: "/communities", label: "Communities", icon: Hash },
  { href: "/messages", label: "Messages", icon: MessageSquare },
  { href: "/notifications", label: "Notifications", icon: Bell },
  { href: "/settings", label: "Settings", icon: Settings },
] as const;

const UPCOMING_NAV = [
  { label: "Discover", phase: "P7", icon: Compass },
  { label: "Events", phase: "P7", icon: Calendar },
] as const;

const STATUS_DOT: Record<ProfileStatus, string> = {
  online: "bg-success",
  idle: "bg-warning",
  dnd: "bg-danger",
  offline: "bg-soft",
};

function SidebarContent({
  displayName,
  username,
  email,
  status,
  pathname,
  unreadNotifications,
  onNavigate,
}: {
  displayName: string;
  username: string | null;
  email: string;
  status: ProfileStatus;
  pathname: string;
  unreadNotifications: number;
  onNavigate?: () => void;
}) {
  return (
    <div className="flex h-full flex-col justify-between bg-space border-r border-border-subtle">
      <div className="p-4">
        <Link href="/dashboard" onClick={onNavigate} className="inline-block">
          <VyboraWordmark size="sm" showTagline />
        </Link>

        <nav aria-label="Platform" className="mt-7 space-y-1">
          <p className="px-2.5 pb-1 font-mono text-[10px] uppercase tracking-widest text-soft/75">
            Workspace
          </p>
          {ACTIVE_NAV.map((item) => {
            const active =
              pathname === item.href ||
              (item.href !== "/dashboard" && pathname.startsWith(`${item.href}/`));
            const Icon = item.icon;
            const showBadge = item.href === "/notifications" && unreadNotifications > 0;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                className={`flex items-center justify-between gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors ${
                  active
                    ? "bg-purple/18 text-ice border border-purple/40"
                    : "text-soft hover:bg-ice/5 hover:text-ice border border-transparent"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  {item.label}
                </span>
                {showBadge ? (
                  <span className="rounded-full bg-cyan px-1.5 py-0.5 font-mono text-[10px] font-bold text-void">
                    {unreadNotifications > 99 ? "99+" : unreadNotifications}
                  </span>
                ) : null}
              </Link>
            );
          })}

          <p className="px-2.5 pb-1 pt-5 font-mono text-[10px] uppercase tracking-widest text-soft/75">
            Upcoming Phases
          </p>
          {UPCOMING_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                aria-disabled="true"
                title={`Planned for ${item.phase}`}
                className="flex items-center justify-between rounded-lg px-2.5 py-2 text-sm text-soft/50 cursor-not-allowed"
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  {item.label}
                </span>
                <span className="font-mono text-[10px] text-soft/60">
                  {item.phase}
                </span>
              </div>
            );
          })}
        </nav>
      </div>

      {/* Bottom user dock */}
      <div className="border-t border-border-subtle bg-void/60 p-3">
        <div className="flex items-center gap-2.5 rounded-lg px-2 py-1.5">
          <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-purple/25 border border-purple/45 font-display text-sm font-bold text-ice">
            {(displayName || email).slice(0, 1).toUpperCase()}
            <span
              className={`absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-void ${STATUS_DOT[status]}`}
              aria-label={`Status: ${status}`}
            />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-ice">
              {displayName || "Explorer"}
            </p>
            <p className="truncate font-mono text-[11px] text-soft">
              {username ? `@${username}` : email}
            </p>
          </div>
          <form action={signOutAction}>
            <button
              type="submit"
              title="Sign out"
              aria-label="Sign out"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-soft transition-colors hover:bg-ice/10 hover:text-ice"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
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
  unreadNotifications = 0,
  children,
}: PlatformShellProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-void text-ice flex">
      <aside className="hidden w-64 shrink-0 md:block">
        <div className="sticky top-0 h-screen">
          <SidebarContent
            displayName={displayName}
            username={username}
            email={email}
            status={status}
            pathname={pathname}
            unreadNotifications={unreadNotifications}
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
              pathname={pathname}
              unreadNotifications={unreadNotifications}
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
          <VyboraWordmark size="sm" />
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border-subtle bg-void text-ice"
          >
            {mobileOpen ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </header>

        <main id="main-content" className="mx-auto w-full max-w-6xl flex-1 p-5 sm:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
