"use client";

import { useFormStatus } from "react-dom";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  Info,
  Loader2,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { signInWithGoogleAction } from "@/features/auth/actions";
import { VyboraWordmark } from "@/components/brand/VyboraLogo";
import { StatusBadge } from "@/components/ui/StatePatterns";

function GoogleGlyph() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-5 w-5 shrink-0"
      aria-hidden="true"
    >
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.47a5.53 5.53 0 0 1-2.4 3.63v3h3.88c2.27-2.09 3.54-5.17 3.54-8.87Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.07 7.94-2.9l-3.88-3c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.95H1.28v3.1A12 12 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.3a7.2 7.2 0 0 1 0-4.6V6.6H1.28a12 12 0 0 0 0 10.8l4-3.1Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.76 0 3.34.61 4.58 1.8l3.43-3.43C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.6l4 3.1c.95-2.84 3.6-4.95 6.72-4.95Z"
      />
    </svg>
  );
}

function GoogleSubmitButton({
  configured,
  label,
}: {
  configured: boolean;
  label: string;
}) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={!configured || pending}
      className="group inline-flex w-full items-center justify-center gap-3 border-2 border-ice/25 bg-ice px-5 py-3.5 text-sm font-bold uppercase tracking-wider text-void shadow-[4px_4px_0_0_rgba(145,76,255,0.65)] transition-all duration-150 hover:-translate-y-0.5 hover:border-cyan hover:bg-white hover:shadow-[6px_6px_0_0_rgba(0,213,255,0.55)] active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
    >
      {pending ? (
        <Loader2 className="h-5 w-5 animate-spin text-purple" aria-hidden="true" />
      ) : (
        <GoogleGlyph />
      )}
      <span>{pending ? "Redirecting to Google…" : label}</span>
    </button>
  );
}

function AuthCardLayout({
  badgeText,
  title,
  subtitle,
  configured,
  children,
  footer,
}: {
  badgeText: string;
  title: string;
  subtitle: string;
  configured: boolean;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  return (
    <div className="dot-matrix-bg relative min-h-screen overflow-hidden bg-void text-ice">
      <div
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            "radial-gradient(ellipse 55% 45% at 50% 15%, rgba(145,76,255,0.22) 0%, rgba(0,213,255,0.09) 45%, rgba(8,8,16,0.92) 80%)",
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto flex min-h-screen max-w-md flex-col justify-center px-4 py-12">
        <div className="mb-8 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 font-mono text-xs text-soft transition-colors hover:text-cyan"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to Neon Nexus
          </Link>
          <StatusBadge tone={configured ? "cyan" : "warning"}>
            {configured ? badgeText : "Needs .env.local"}
          </StatusBadge>
        </div>

        <div className="portal-glow voxel-glass rounded-2xl border-2 border-border-strong p-7">
          <div className="mb-6 flex flex-col items-start gap-3">
            <VyboraWordmark size="md" showTagline />
            <h1 className="font-display text-3xl font-bold tracking-tight text-ice">
              {title}
            </h1>
            <p className="text-sm leading-relaxed text-soft">{subtitle}</p>
          </div>

          {!configured ? (
            <div
              role="note"
              className="mb-6 flex items-start gap-2.5 rounded-xl border border-warning/35 bg-warning/8 p-3.5 text-xs leading-relaxed text-ice"
            >
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-warning" aria-hidden="true" />
              <span>
                <strong className="font-semibold text-warning">
                  Connect Supabase first:
                </strong>{" "}
                Add your real{" "}
                <code className="font-mono text-cyan">NEXT_PUBLIC_SUPABASE_URL</code>{" "}
                and{" "}
                <code className="font-mono text-cyan">
                  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
                </code>{" "}
                (or legacy{" "}
                <code className="font-mono text-soft">
                  NEXT_PUBLIC_SUPABASE_ANON_KEY
                </code>
                ){" "}
                to <code className="font-mono">.env.local</code> and restart the
                server.
              </span>
            </div>
          ) : null}

          {children}

          <div className="mt-6 space-y-2 rounded-xl border border-border-subtle bg-void/60 p-3.5 text-xs text-soft">
            <p className="flex items-center gap-2 text-ice">
              <ShieldCheck className="h-4 w-4 shrink-0 text-mint" aria-hidden="true" />
              <span>Verified Google account sign-in only</span>
            </p>
            <p className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 shrink-0 text-cyan" aria-hidden="true" />
              <span>Instant entry — no passwords or email confirmation delays.</span>
            </p>
          </div>

          {footer ? (
            <div className="mt-6 border-t border-border-subtle pt-5 text-center text-xs text-soft">
              {footer}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export function LoginForm({
  configured,
  nextPath,
  initialError,
  reason,
}: {
  configured: boolean;
  nextPath?: string;
  initialError?: string;
  reason?: string;
}) {
  const queryErrorMessage =
    initialError === "unconfigured"
      ? "Supabase is not configured yet."
      : initialError === "oauth_failed" || initialError === "callback_failed"
        ? "Could not complete Google sign-in. Make sure Google OAuth is enabled in Supabase and try again."
        : initialError === "missing_code"
          ? "Google sign-in callback code was missing."
          : undefined;

  return (
    <AuthCardLayout
      badgeText="Google Sign-In"
      title="Return to Neon Nexus"
      subtitle="Sign in with your Google account to enter your dashboard, communities, and watch rooms."
      configured={configured}
      footer={
        <>
          New to VYBORA?{" "}
          <Link href="/signup" className="font-medium text-cyan hover:underline">
            Sign up with Google
          </Link>
        </>
      }
    >
      {reason === "auth_required" && !queryErrorMessage ? (
        <div
          role="note"
          className="mb-5 flex items-start gap-2.5 rounded-xl border border-cyan/35 bg-cyan/10 p-3 text-xs leading-relaxed text-ice"
        >
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-cyan" aria-hidden="true" />
          <span>
            Please continue with Google first to enter the dashboard and operate
            VYBORA features.
          </span>
        </div>
      ) : null}

      {queryErrorMessage ? (
        <div
          role="alert"
          className="mb-5 flex items-start gap-2.5 rounded-xl border border-danger/40 bg-danger/10 p-3 text-xs leading-relaxed text-ice"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-danger" aria-hidden="true" />
          <span>{queryErrorMessage}</span>
        </div>
      ) : null}

      <form action={signInWithGoogleAction}>
        <input type="hidden" name="next" value={nextPath ?? "/dashboard"} />
        <GoogleSubmitButton configured={configured} label="Continue with Google" />
      </form>
    </AuthCardLayout>
  );
}

export function SignupForm({
  configured,
  nextPath,
}: {
  configured: boolean;
  nextPath?: string;
}) {
  return (
    <AuthCardLayout
      badgeText="Google Sign-Up"
      title="Claim your portal identity"
      subtitle="Create your VYBORA account in one click with Google. After entering, pick your username and voxel avatar."
      configured={configured}
      footer={
        <>
          Already have an account?{" "}
          <Link href="/login" className="font-medium text-cyan hover:underline">
            Sign in with Google
          </Link>
        </>
      }
    >
      <form action={signInWithGoogleAction}>
        <input type="hidden" name="next" value={nextPath ?? "/dashboard"} />
        <GoogleSubmitButton configured={configured} label="Sign up with Google" />
      </form>
    </AuthCardLayout>
  );
}
