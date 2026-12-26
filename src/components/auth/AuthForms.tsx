"use client";

import { useActionState } from "react";
import Link from "next/link";
import { AlertCircle, ArrowLeft, CheckCircle2, Info, Loader2 } from "lucide-react";
import {
  forgotPasswordAction,
  resetPasswordAction,
  signInAction,
  signInWithGoogleAction,
  signUpAction,
  type ActionState,
} from "@/features/auth/actions";
import { VyboraWordmark } from "@/components/brand/VyboraLogo";
import { StatusBadge } from "@/components/ui/StatePatterns";

const INITIAL_STATE: ActionState = { status: "idle" };

function AuthCardLayout({
  title,
  subtitle,
  configured,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  configured: boolean;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-void text-ice">
      <div
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            "radial-gradient(ellipse 55% 45% at 50% 15%, rgba(145,76,255,0.22) 0%, rgba(0,213,255,0.08) 45%, rgba(8,8,16,0.98) 80%)",
        }}
        aria-hidden="true"
      />
      <div
        className="nexus-grid nexus-radial-mask pointer-events-none fixed inset-0 opacity-45"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto flex min-h-screen max-w-md flex-col justify-center px-4 py-12">
        <div className="mb-8 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-mono text-soft transition-colors hover:text-cyan"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to Neon Nexus
          </Link>
          <StatusBadge tone={configured ? "cyan" : "warning"}>
            {configured ? "Auth Ready" : "Needs .env.local"}
          </StatusBadge>
        </div>

        <div className="portal-glow rounded-2xl border border-border-strong bg-space/92 p-7 backdrop-blur-md">
          <div className="mb-6 flex flex-col items-start gap-3">
            <VyboraWordmark size="md" showTagline />
            <h1 className="font-display text-2xl font-bold tracking-tight text-ice">
              {title}
            </h1>
            <p className="text-sm text-soft">{subtitle}</p>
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
                dev server.
              </span>
            </div>
          ) : null}

          {children}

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

function FormFeedback({ state }: { state: ActionState }) {
  if (state.status === "idle" || !state.message) return null;

  const isError = state.status === "error";
  return (
    <div
      role={isError ? "alert" : "status"}
      className={`mb-4 flex items-start gap-2.5 rounded-xl border p-3 text-xs leading-relaxed ${
        isError
          ? "border-danger/40 bg-danger/10 text-ice"
          : "border-success/40 bg-success/10 text-ice"
      }`}
    >
      {isError ? (
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-danger" aria-hidden="true" />
      ) : (
        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden="true" />
      )}
      <span>{state.message}</span>
    </div>
  );
}

function InputField({
  id,
  name,
  label,
  type = "text",
  placeholder,
  autoComplete,
  error,
  required = true,
  disabled,
}: {
  id: string;
  name: string;
  label: string;
  type?: string;
  placeholder?: string;
  autoComplete?: string;
  error?: string;
  required?: boolean;
  disabled?: boolean;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-xs font-medium text-ice">
        {label}
      </label>
      <input
        id={id}
        name={name}
        type={type}
        required={required}
        disabled={disabled}
        placeholder={placeholder}
        autoComplete={autoComplete}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`w-full rounded-lg border bg-void/80 px-3.5 py-2.5 text-sm text-ice placeholder:text-soft/50 transition-colors focus:border-cyan focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 ${
          error ? "border-danger/60" : "border-border-subtle"
        }`}
      />
      {error ? (
        <p id={`${id}-error`} className="mt-1 text-xs text-danger">
          {error}
        </p>
      ) : null}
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
  const [state, action, pending] = useActionState(signInAction, INITIAL_STATE);

  const queryErrorMessage =
    initialError === "unconfigured"
      ? "Supabase is not configured in .env.local yet."
      : initialError === "oauth_failed" || initialError === "callback_failed"
        ? "Could not complete sign-in. Please try again."
        : initialError === "missing_code"
          ? "Sign-in callback code was missing."
          : undefined;

  return (
    <AuthCardLayout
      title="Return to Neon Nexus"
      subtitle="Sign in with your VYBORA account to access your dashboard and watch spaces."
      configured={configured}
      footer={
        <>
          New to VYBORA?{" "}
          <Link href="/signup" className="font-medium text-cyan hover:underline">
            Create an account
          </Link>
        </>
      }
    >
      {reason === "auth_required" && state.status === "idle" && !queryErrorMessage ? (
        <div
          role="note"
          className="mb-4 flex items-start gap-2.5 rounded-xl border border-cyan/35 bg-cyan/10 p-3 text-xs leading-relaxed text-ice"
        >
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-cyan" aria-hidden="true" />
          <span>
            Please sign in or{" "}
            <Link href="/signup" className="font-semibold text-cyan hover:underline">
              create an account
            </Link>{" "}
            first to enter the dashboard and operate VYBORA features.
          </span>
        </div>
      ) : null}

      {queryErrorMessage && state.status === "idle" ? (
        <FormFeedback state={{ status: "error", message: queryErrorMessage }} />
      ) : (
        <FormFeedback state={state} />
      )}

      <form action={action} className="space-y-4">
        <input type="hidden" name="next" value={nextPath ?? "/dashboard"} />
        <InputField
          id="login-email"
          name="email"
          label="Email address"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          error={state.fieldErrors?.email}
          disabled={!configured || pending}
        />
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label
              htmlFor="login-password"
              className="text-xs font-medium text-ice"
            >
              Password
            </label>
            <Link
              href="/forgot-password"
              className="text-xs text-cyan hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <input
            id="login-password"
            name="password"
            type="password"
            required
            disabled={!configured || pending}
            placeholder="••••••••••••"
            autoComplete="current-password"
            aria-invalid={Boolean(state.fieldErrors?.password)}
            className={`w-full rounded-lg border bg-void/80 px-3.5 py-2.5 text-sm text-ice placeholder:text-soft/50 transition-colors focus:border-cyan focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 ${
              state.fieldErrors?.password
                ? "border-danger/60"
                : "border-border-subtle"
            }`}
          />
          {state.fieldErrors?.password ? (
            <p className="mt-1 text-xs text-danger">
              {state.fieldErrors.password}
            </p>
          ) : null}
        </div>

        <button
          type="submit"
          disabled={!configured || pending}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-purple/60 bg-purple px-4 py-2.5 text-sm font-medium text-ice transition-colors hover:bg-[#a063ff] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {pending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
          {pending ? "Signing in…" : "Sign in"}
        </button>
      </form>

      <div className="my-5 flex items-center gap-3 text-[11px] font-mono text-soft">
        <span className="h-px flex-1 bg-border-subtle" />
        <span>OR</span>
        <span className="h-px flex-1 bg-border-subtle" />
      </div>

      <form action={signInWithGoogleAction}>
        <input type="hidden" name="next" value={nextPath ?? "/dashboard"} />
        <button
          type="submit"
          disabled={!configured}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-border-strong bg-obsidian px-4 py-2.5 text-sm font-medium text-ice transition-colors hover:bg-surface-elevated disabled:cursor-not-allowed disabled:opacity-50"
        >
          Continue with Google
        </button>
      </form>
    </AuthCardLayout>
  );
}

export function SignupForm({ configured }: { configured: boolean }) {
  const [state, action, pending] = useActionState(signUpAction, INITIAL_STATE);

  return (
    <AuthCardLayout
      title="Claim your portal identity"
      subtitle="Create your account to reserve your username and enter Neon Nexus."
      configured={configured}
      footer={
        <>
          Already have an account?{" "}
          <Link href="/login" className="font-medium text-cyan hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      <FormFeedback state={state} />

      <form action={action} className="space-y-4">
        <InputField
          id="signup-display-name"
          name="displayName"
          label="Display name"
          placeholder="Nova"
          autoComplete="name"
          error={state.fieldErrors?.displayName}
          disabled={!configured || pending}
        />
        <InputField
          id="signup-email"
          name="email"
          label="Email address"
          type="email"
          placeholder="you@example.com"
          autoComplete="email"
          error={state.fieldErrors?.email}
          disabled={!configured || pending}
        />
        <InputField
          id="signup-password"
          name="password"
          label="Password (min. 8 characters)"
          type="password"
          placeholder="••••••••••••"
          autoComplete="new-password"
          error={state.fieldErrors?.password}
          disabled={!configured || pending}
        />

        <button
          type="submit"
          disabled={!configured || pending}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-purple/60 bg-purple px-4 py-2.5 text-sm font-medium text-ice transition-colors hover:bg-[#a063ff] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {pending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
          {pending ? "Creating account…" : "Create account"}
        </button>
      </form>

      <div className="my-5 flex items-center gap-3 text-[11px] font-mono text-soft">
        <span className="h-px flex-1 bg-border-subtle" />
        <span>OR</span>
        <span className="h-px flex-1 bg-border-subtle" />
      </div>

      <form action={signInWithGoogleAction}>
        <input type="hidden" name="next" value="/dashboard" />
        <button
          type="submit"
          disabled={!configured}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-border-strong bg-obsidian px-4 py-2.5 text-sm font-medium text-ice transition-colors hover:bg-surface-elevated disabled:cursor-not-allowed disabled:opacity-50"
        >
          Continue with Google
        </button>
      </form>
    </AuthCardLayout>
  );
}

export function ForgotPasswordForm({ configured }: { configured: boolean }) {
  const [state, action, pending] = useActionState(
    forgotPasswordAction,
    INITIAL_STATE
  );

  return (
    <AuthCardLayout
      title="Reset your password"
      subtitle="Enter your email address and we will send you a password recovery link."
      configured={configured}
      footer={
        <>
          Remembered your password?{" "}
          <Link href="/login" className="font-medium text-cyan hover:underline">
            Back to sign in
          </Link>
        </>
      }
    >
      <FormFeedback state={state} />

      <form action={action} className="space-y-4">
        <InputField
          id="forgot-email"
          name="email"
          label="Email address"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          error={state.fieldErrors?.email}
          disabled={!configured || pending}
        />
        <button
          type="submit"
          disabled={!configured || pending}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-purple/60 bg-purple px-4 py-2.5 text-sm font-medium text-ice transition-colors hover:bg-[#a063ff] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {pending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
          {pending ? "Sending link…" : "Send reset link"}
        </button>
      </form>
    </AuthCardLayout>
  );
}

export function ResetPasswordForm({ configured }: { configured: boolean }) {
  const [state, action, pending] = useActionState(
    resetPasswordAction,
    INITIAL_STATE
  );

  return (
    <AuthCardLayout
      title="Choose a new password"
      subtitle="Update your password to secure your VYBORA account."
      configured={configured}
      footer={
        <Link href="/dashboard" className="font-medium text-cyan hover:underline">
          Continue to dashboard
        </Link>
      }
    >
      <FormFeedback state={state} />

      <form action={action} className="space-y-4">
        <InputField
          id="reset-password"
          name="password"
          label="New password"
          type="password"
          autoComplete="new-password"
          placeholder="••••••••••••"
          error={state.fieldErrors?.password}
          disabled={!configured || pending}
        />
        <InputField
          id="reset-confirm-password"
          name="confirmPassword"
          label="Confirm new password"
          type="password"
          autoComplete="new-password"
          placeholder="••••••••••••"
          error={state.fieldErrors?.confirmPassword}
          disabled={!configured || pending}
        />
        <button
          type="submit"
          disabled={!configured || pending}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-purple/60 bg-purple px-4 py-2.5 text-sm font-medium text-ice transition-colors hover:bg-[#a063ff] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {pending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
          {pending ? "Updating…" : "Update password"}
        </button>
      </form>
    </AuthCardLayout>
  );
}
