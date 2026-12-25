"use client";

import Link from "next/link";
import { ArrowLeft, Info, Lock } from "lucide-react";
import { VyboraWordmark } from "@/components/brand/VyboraLogo";
import { StatusBadge } from "@/components/ui/StatePatterns";

interface AuthShellProps {
  mode: "login" | "signup";
}

/**
 * Visual auth-screen shell for Phase 1.
 * Intentionally disables form submission and clearly discloses that real Supabase
 * authentication is wired in Phase 2 (no fake success or simulated accounts).
 */
export function AuthShell({ mode }: AuthShellProps) {
  const isSignup = mode === "signup";

  return (
    <div className="relative min-h-screen overflow-hidden bg-void text-ice">
      {/* Subtle Neon Nexus backdrop */}
      <div
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            "radial-gradient(ellipse 55% 45% at 50% 15%, rgba(145,76,255,0.22) 0%, rgba(0,213,255,0.08) 45%, rgba(8,8,16,0.98) 80%)",
        }}
        aria-hidden="true"
      />
      <div className="nexus-grid nexus-radial-mask pointer-events-none fixed inset-0 opacity-45" aria-hidden="true" />

      <div className="relative z-10 mx-auto flex min-h-screen max-w-md flex-col justify-center px-4 py-12">
        <div className="mb-8 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-mono text-soft transition-colors hover:text-cyan"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to Neon Nexus
          </Link>
          <StatusBadge tone="warning">Phase 1 UI Shell</StatusBadge>
        </div>

        <div className="portal-glow rounded-2xl border border-border-strong bg-space/92 p-7 backdrop-blur-md">
          <div className="mb-6 flex flex-col items-start gap-3">
            <VyboraWordmark size="md" showTagline />
            <h1 className="font-display text-2xl font-bold tracking-tight text-ice">
              {isSignup ? "Claim your portal identity" : "Return to Neon Nexus"}
            </h1>
            <p className="text-sm text-soft">
              {isSignup
                ? "Account creation, email verification, and profile setup arrive in Phase 2."
                : "Sign in with email or Google once Supabase authentication is connected in Phase 2."}
            </p>
          </div>

          <div
            role="note"
            className="mb-6 flex items-start gap-2.5 rounded-xl border border-cyan/30 bg-cyan/8 p-3.5 text-xs leading-relaxed text-ice"
          >
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-cyan" aria-hidden="true" />
            <span>
              <strong className="font-semibold text-cyan">Preview shell only:</strong>{" "}
              Backend authentication is not connected yet, so form submission is
              intentionally disabled. No data is sent or stored.
            </span>
          </div>

          <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
            {isSignup ? (
              <div>
                <label
                  htmlFor="auth-username"
                  className="mb-1.5 block text-xs font-medium text-ice"
                >
                  Username
                </label>
                <input
                  id="auth-username"
                  type="text"
                  disabled
                  placeholder="neon_voyager"
                  className="w-full rounded-lg border border-border-subtle bg-void/80 px-3.5 py-2.5 text-sm text-soft placeholder:text-soft/50 disabled:cursor-not-allowed disabled:opacity-70"
                />
              </div>
            ) : null}

            <div>
              <label
                htmlFor="auth-email"
                className="mb-1.5 block text-xs font-medium text-ice"
              >
                Email address
              </label>
              <input
                id="auth-email"
                type="email"
                disabled
                placeholder="you@example.com"
                className="w-full rounded-lg border border-border-subtle bg-void/80 px-3.5 py-2.5 text-sm text-soft placeholder:text-soft/50 disabled:cursor-not-allowed disabled:opacity-70"
              />
            </div>

            <div>
              <label
                htmlFor="auth-password"
                className="mb-1.5 block text-xs font-medium text-ice"
              >
                Password
              </label>
              <input
                id="auth-password"
                type="password"
                disabled
                placeholder="••••••••••••"
                className="w-full rounded-lg border border-border-subtle bg-void/80 px-3.5 py-2.5 text-sm text-soft placeholder:text-soft/50 disabled:cursor-not-allowed disabled:opacity-70"
              />
            </div>

            <button
              type="button"
              disabled
              className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-purple/40 bg-purple/45 px-4 py-2.5 text-sm font-medium text-ice/80 cursor-not-allowed"
            >
              <Lock className="h-4 w-4" aria-hidden="true" />
              {isSignup
                ? "Create account (enabled in Phase 2)"
                : "Sign in (enabled in Phase 2)"}
            </button>
          </form>

          <div className="mt-6 border-t border-border-subtle pt-5 text-center text-xs text-soft">
            {isSignup ? (
              <>
                Already have an account shell?{" "}
                <Link href="/login" className="font-medium text-cyan hover:underline">
                  View sign in
                </Link>
              </>
            ) : (
              <>
                New to VYBORA?{" "}
                <Link href="/signup" className="font-medium text-cyan hover:underline">
                  View sign up
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
