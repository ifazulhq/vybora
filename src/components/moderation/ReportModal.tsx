"use client";

import { useActionState, useState } from "react";
import { AlertCircle, CheckCircle2, Flag, Loader2, X } from "lucide-react";
import type { ActionState } from "@/features/auth/actions";
import { submitReportAction } from "@/features/moderation/actions";
import type { ReportTargetType } from "@/types/database";

const INITIAL_STATE: ActionState = { status: "idle" };

export function ReportButton({
  targetType,
  targetId,
  label = "Report",
  compact = false,
}: {
  targetType: ReportTargetType;
  targetId: string;
  label?: string;
  compact?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState(
    submitReportAction,
    INITIAL_STATE
  );

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        title={label}
        aria-label={label}
        className={
          compact
            ? "inline-flex h-7 w-7 items-center justify-center rounded-md text-soft transition-colors hover:bg-danger/15 hover:text-danger"
            : "inline-flex items-center gap-1.5 rounded-lg border border-border-subtle bg-obsidian px-2.5 py-1.5 text-xs text-soft transition-colors hover:border-danger/40 hover:text-danger"
        }
      >
        <Flag className="h-3.5 w-3.5" aria-hidden="true" />
        {compact ? null : label}
      </button>

      {open ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Report ${targetType}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-void/75 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-md rounded-2xl border border-border-strong bg-space p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold text-ice">
                Report {targetType}
              </h2>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close report dialog"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-soft hover:bg-ice/10 hover:text-ice"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <p className="mt-1 text-xs text-soft">
              Reports are private — the reported user is not shown who submitted it.
            </p>

            {state.status !== "idle" && state.message ? (
              <div
                className={`mt-4 flex items-start gap-2 rounded-xl border p-3 text-xs ${
                  state.status === "error"
                    ? "border-danger/40 bg-danger/10 text-ice"
                    : "border-success/40 bg-success/10 text-ice"
                }`}
              >
                {state.status === "error" ? (
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-danger" />
                ) : (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                )}
                <span>{state.message}</span>
              </div>
            ) : null}

            <form action={action} className="mt-4 space-y-4">
              <input type="hidden" name="targetType" value={targetType} />
              <input type="hidden" name="targetId" value={targetId} />

              <div>
                <label className="mb-1.5 block text-xs font-medium text-ice">
                  Reason
                </label>
                <select
                  name="reason"
                  defaultValue="harassment"
                  className="w-full rounded-lg border border-border-subtle bg-void px-3 py-2 text-sm text-ice focus:border-cyan focus:outline-none"
                >
                  <option value="spam">Spam or scam</option>
                  <option value="harassment">Harassment or abuse</option>
                  <option value="unsafe_content">Unsafe or harmful content</option>
                  <option value="impersonation">Impersonation</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-ice">
                  Details (optional)
                </label>
                <textarea
                  name="details"
                  rows={3}
                  maxLength={1000}
                  placeholder="Share any context that helps moderators review this."
                  className="w-full rounded-lg border border-border-subtle bg-void px-3 py-2 text-sm text-ice placeholder:text-soft/50 focus:border-cyan focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="rounded-lg border border-border-strong bg-obsidian px-4 py-2 text-xs font-medium text-ice hover:bg-surface-elevated"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={pending || state.status === "success"}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-danger/50 bg-danger/20 px-4 py-2 text-xs font-medium text-ice hover:bg-danger/30 disabled:opacity-50"
                >
                  {pending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
                  Submit report
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </>
  );
}
