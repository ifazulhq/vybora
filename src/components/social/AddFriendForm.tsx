"use client";

import { useActionState } from "react";
import { AlertCircle, CheckCircle2, Loader2, UserPlus } from "lucide-react";
import type { ActionState } from "@/features/auth/actions";
import { sendFriendRequestAction } from "@/features/social/actions";

const INITIAL_STATE: ActionState = { status: "idle" };

export function AddFriendForm() {
  const [state, action, pending] = useActionState(
    sendFriendRequestAction,
    INITIAL_STATE
  );

  return (
    <form
      action={action}
      className="rounded-2xl border border-border-subtle bg-space p-5 space-y-3"
    >
      <div>
        <h2 className="font-display text-base font-semibold text-ice">
          Add friend by username
        </h2>
        <p className="text-xs text-soft">
          Enter their exact VYBORA username (without the @ symbol).
        </p>
      </div>

      {state.status !== "idle" && state.message ? (
        <div
          role={state.status === "error" ? "alert" : "status"}
          className={`flex items-center gap-2 rounded-lg border p-2.5 text-xs ${
            state.status === "error"
              ? "border-danger/40 bg-danger/10 text-ice"
              : "border-success/40 bg-success/10 text-ice"
          }`}
        >
          {state.status === "error" ? (
            <AlertCircle className="h-3.5 w-3.5 shrink-0 text-danger" />
          ) : (
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-success" />
          )}
          {state.message}
        </div>
      ) : null}

      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          name="username"
          type="text"
          required
          placeholder="neon_voyager"
          className="flex-1 rounded-lg border border-border-subtle bg-void px-3.5 py-2.5 font-mono text-sm text-ice placeholder:text-soft/50 focus:border-cyan focus:outline-none"
        />
        <button
          type="submit"
          disabled={pending}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-purple/60 bg-purple px-4 py-2.5 text-sm font-medium text-ice transition-colors hover:bg-[#a063ff] disabled:opacity-50"
        >
          {pending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <UserPlus className="h-4 w-4" />
          )}
          Send request
        </button>
      </div>
    </form>
  );
}
