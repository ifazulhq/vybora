"use client";

import { useActionState } from "react";
import { AlertCircle, Loader2, Tv } from "lucide-react";
import type { ActionState } from "@/features/auth/actions";
import { createWatchRoomAction } from "@/features/watch-rooms/actions";

const INITIAL_STATE: ActionState = { status: "idle" };

export function CreateRoomForm() {
  const [state, action, pending] = useActionState(
    createWatchRoomAction,
    INITIAL_STATE
  );

  return (
    <form
      action={action}
      className="space-y-4 rounded-2xl border border-border-subtle bg-space p-5"
    >
      <div>
        <h2 className="font-display text-base font-semibold text-ice">
          Create a watch room
        </h2>
        <p className="text-xs text-soft">
          Synchronized YouTube playback using the official IFrame Player API.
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

      <div className="grid gap-3 sm:grid-cols-2">
        <input
          name="title"
          type="text"
          required
          placeholder="Friday Sci-Fi Marathon"
          className="rounded-lg border border-border-subtle bg-void px-3.5 py-2 text-sm text-ice placeholder:text-soft/50 focus:border-cyan focus:outline-none"
        />
        <input
          name="youtubeInput"
          type="text"
          placeholder="Initial YouTube URL or ID (optional)"
          className="rounded-lg border border-border-subtle bg-void px-3.5 py-2 font-mono text-sm text-ice placeholder:text-soft/50 focus:border-cyan focus:outline-none"
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <input
          name="description"
          type="text"
          placeholder="Short description (optional)"
          className="rounded-lg border border-border-subtle bg-void px-3.5 py-2 text-sm text-ice placeholder:text-soft/50 focus:border-cyan focus:outline-none"
        />
        <select
          name="visibility"
          defaultValue="private"
          className="rounded-lg border border-border-subtle bg-void px-3 py-2 text-sm text-ice focus:border-cyan focus:outline-none"
        >
          <option value="private">Private (invite only)</option>
          <option value="public">Public</option>
          <option value="invite_only">Invite link only</option>
        </select>
        <input
          name="capacity"
          type="number"
          min={2}
          max={100}
          defaultValue={100}
          aria-label="Room capacity"
          className="rounded-lg border border-border-subtle bg-void px-3.5 py-2 font-mono text-sm text-ice focus:border-cyan focus:outline-none"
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
            <Tv className="h-4 w-4" />
          )}
          Create room
        </button>
      </div>
    </form>
  );
}
