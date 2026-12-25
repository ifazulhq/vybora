import type { ReactNode } from "react";
import { AlertTriangle, Inbox, Loader2 } from "lucide-react";

interface LoadingPanelProps {
  label?: string;
  className?: string;
}

export function LoadingPanel({
  label = "Loading space…",
  className = "",
}: LoadingPanelProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex flex-col items-center justify-center gap-3 rounded-xl border border-border-subtle bg-space/80 p-8 text-center ${className}`}
    >
      <Loader2 className="h-6 w-6 animate-spin text-cyan" aria-hidden="true" />
      <p className="font-mono text-xs uppercase tracking-widest text-soft">{label}</p>
    </div>
  );
}

interface EmptyStateProps {
  title: string;
  description: string;
  action?: ReactNode;
}

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-border-strong bg-space/60 p-8 text-center">
      <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-border-subtle bg-obsidian text-soft">
        <Inbox className="h-5 w-5" aria-hidden="true" />
      </div>
      <h3 className="font-display text-base font-semibold text-ice">{title}</h3>
      <p className="max-w-sm text-sm text-soft">{description}</p>
      {action ? <div className="mt-2">{action}</div> : null}
    </div>
  );
}

interface ErrorStateProps {
  title?: string;
  description: string;
  onRetry?: () => void;
}

export function ErrorState({
  title = "Unable to load this view",
  description,
  onRetry,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center gap-3 rounded-xl border border-danger/35 bg-danger/5 p-8 text-center"
    >
      <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-danger/35 bg-danger/10 text-danger">
        <AlertTriangle className="h-5 w-5" aria-hidden="true" />
      </div>
      <h3 className="font-display text-base font-semibold text-ice">{title}</h3>
      <p className="max-w-sm text-sm text-soft">{description}</p>
      {onRetry ? (
        <button
          type="button"
          onClick={onRetry}
          className="mt-1 rounded-lg border border-border-strong bg-obsidian px-4 py-2 text-xs font-medium text-ice transition-colors hover:bg-surface-elevated"
        >
          Try again
        </button>
      ) : null}
    </div>
  );
}

interface StatusBadgeProps {
  children: ReactNode;
  tone?: "purple" | "cyan" | "pink" | "neutral" | "warning";
}

const TONE_MAP = {
  purple: "border-purple/40 bg-purple/12 text-[#c8a6ff]",
  cyan: "border-cyan/35 bg-cyan/10 text-cyan",
  pink: "border-pink/35 bg-pink/10 text-[#ff8fdc]",
  neutral: "border-border-strong bg-obsidian text-soft",
  warning: "border-warning/35 bg-warning/10 text-warning",
} as const;

export function StatusBadge({ children, tone = "neutral" }: StatusBadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-medium tracking-wide ${TONE_MAP[tone]}`}
    >
      {children}
    </span>
  );
}
