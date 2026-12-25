"use client";

import { useActionState } from "react";
import { AlertCircle, Loader2, MessageSquarePlus } from "lucide-react";
import type { ActionState } from "@/features/auth/actions";
import { startConversationAction } from "@/features/messaging/actions";

const INITIAL_STATE: ActionState = { status: "idle" };

export function StartConversationForm() {
  const [state, action, pending] = useActionState(
    startConversationAction,
    INITIAL_STATE
  );

  return (
    <form
      action={action}
      className="space-y-3 rounded-2xl border border-border-subtle bg-space p-5"
    >
      <div>
        <h2 className="font-display text-base font-semibold text-ice">
          Start a DM or group chat
        </h2>
        <p className="text-xs text-soft">
          Enter one username for a DM, or comma-separated usernames for a group.
        </p>
      </div>

      {state.status === "error" && state.message ? (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-lg border border-danger/40 bg-danger/10 p-2.5 text-xs text-ice"
        >
          <AlertCircle className="h-3.5 w-3.5 shrink-0 text-danger" />
          {state.message}
        </div>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-3">
        <input
          name="usernames"
          type="text"
          required
          placeholder="nova, pixel_fox"
          className="sm:col-span-2 rounded-lg border border-border-subtle bg-void px-3.5 py-2 font-mono text-sm text-ice placeholder:text-soft/50 focus:border-cyan focus:outline-none"
        />
        <input
          name="title"
          type="text"
          placeholder="Group title (optional)"
          className="rounded-lg border border-border-subtle bg-void px-3.5 py-2 text-sm text-ice placeholder:text-soft/50 focus:border-cyan focus:outline-none"
        />
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={pending}
          className="inline-flex items-center gap-2 rounded-lg border border-purple/60 bg-purple px-4 py-2 text-sm font-medium text-ice hover:bg-[#a063ff] disabled:opacity-50"
        >
          {pending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <MessageSquarePlus className="h-4 w-4" />
          )}
          Start conversation
        </button>
      </div>
    </form>
  );
}
