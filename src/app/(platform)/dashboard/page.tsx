import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Settings, Shield, Sparkles } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { StatusBadge } from "@/components/ui/StatePatterns";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Your VYBORA Neon Nexus home workspace.",
};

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
      "username, display_name, bio, status, profile_visibility, activity_visibility, presence_visible, onboarding_completed"
    )
    .eq("id", user.id)
    .maybeSingle();

  const needsOnboarding = !profile?.username || !profile.onboarding_completed;

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <StatusBadge tone="cyan">Phase 2 · Account Active</StatusBadge>
          <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-ice">
            Welcome, {profile?.display_name || user.email?.split("@")[0] || "Explorer"}
          </h1>
          <p className="mt-1.5 text-sm text-soft">
            Your identity is connected to Supabase Auth with Row Level Security.
          </p>
        </div>

        <Link
          href="/settings"
          className="inline-flex items-center gap-2 rounded-lg border border-border-strong bg-obsidian px-4 py-2 text-xs font-medium text-ice transition-colors hover:bg-surface-elevated"
        >
          <Settings className="h-3.5 w-3.5" aria-hidden="true" />
          Profile &amp; privacy
        </Link>
      </div>

      {needsOnboarding ? (
        <div className="portal-glow flex flex-col gap-4 rounded-2xl border border-purple/45 bg-space p-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-purple/40 bg-purple/15 text-purple">
              <Sparkles className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-display text-lg font-semibold text-ice">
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
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-purple px-4 py-2.5 text-sm font-medium text-ice transition-colors hover:bg-[#a063ff]"
          >
            Set up profile
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      ) : null}

      {/* Account snapshot */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-border-subtle bg-space p-5">
          <p className="font-mono text-[11px] uppercase tracking-wider text-soft">
            Username
          </p>
          <p className="mt-2 font-mono text-sm font-medium text-ice">
            {profile?.username ? `@${profile.username}` : "Not set yet"}
          </p>
        </div>
        <div className="rounded-2xl border border-border-subtle bg-space p-5">
          <p className="font-mono text-[11px] uppercase tracking-wider text-soft">
            Profile Visibility
          </p>
          <p className="mt-2 text-sm font-medium capitalize text-ice">
            {profile?.profile_visibility ?? "public"}
          </p>
        </div>
        <div className="rounded-2xl border border-border-subtle bg-space p-5">
          <p className="font-mono text-[11px] uppercase tracking-wider text-soft">
            Email Status
          </p>
          <p className="mt-2 inline-flex items-center gap-1.5 text-sm font-medium text-ice">
            {user.email_confirmed_at ? (
              <>
                <CheckCircle2 className="h-4 w-4 text-success" aria-hidden="true" />
                Verified
              </>
            ) : (
              "Pending confirmation"
            )}
          </p>
        </div>
      </div>

      {/* Honest next phases */}
      <section className="rounded-2xl border border-border-subtle bg-space/70 p-6">
        <div className="flex items-center gap-2">
          <Shield className="h-4 w-4 text-cyan" aria-hidden="true" />
          <h2 className="font-display text-base font-semibold text-ice">
            Next platform milestones
          </h2>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-border-subtle bg-void/60 p-4">
            <p className="font-mono text-[11px] text-cyan">PHASE 3</p>
            <p className="mt-1 text-sm font-medium text-ice">
              Friends, Communities &amp; Messaging
            </p>
            <p className="mt-1 text-xs text-soft">
              Friend requests, blocks, presence, communities, channels, and persistent chat.
            </p>
          </div>
          <div className="rounded-xl border border-border-subtle bg-void/60 p-4">
            <p className="font-mono text-[11px] text-purple">PHASE 4</p>
            <p className="mt-1 text-sm font-medium text-ice">
              Synchronized YouTube Watch Rooms
            </p>
            <p className="mt-1 text-xs text-soft">
              Public/private rooms, host controls, and official IFrame Player sync.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
