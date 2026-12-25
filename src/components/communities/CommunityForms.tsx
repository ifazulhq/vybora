"use client";

import { useActionState } from "react";
import { AlertCircle, CheckCircle2, Loader2, Plus } from "lucide-react";
import type { ActionState } from "@/features/auth/actions";
import {
  createChannelAction,
  createCommunityAction,
} from "@/features/communities/actions";

const INITIAL_STATE: ActionState = { status: "idle" };

export function CreateCommunityForm() {
  const [state, action, pending] = useActionState(
    createCommunityAction,
    INITIAL_STATE
  );

  return (
    <form
      action={action}
      className="space-y-4 rounded-2xl border border-border-subtle bg-space p-5"
    >
      <div>
        <h2 className="font-display text-base font-semibold text-ice">
          Create a community
        </h2>
        <p className="text-xs text-soft">
          Includes default #general, #watch-lounge, and #voice-deck channels.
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
          name="name"
          type="text"
          required
          placeholder="Neon Cinema Club"
          className="rounded-lg border border-border-subtle bg-void px-3.5 py-2 text-sm text-ice placeholder:text-soft/50 focus:border-cyan focus:outline-none"
        />
        <input
          name="slug"
          type="text"
          required
          placeholder="neon-cinema-club"
          className="rounded-lg border border-border-subtle bg-void px-3.5 py-2 font-mono text-sm text-ice placeholder:text-soft/50 focus:border-cyan focus:outline-none"
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <input
          name="description"
          type="text"
          placeholder="Short description (optional)"
          className="sm:col-span-2 rounded-lg border border-border-subtle bg-void px-3.5 py-2 text-sm text-ice placeholder:text-soft/50 focus:border-cyan focus:outline-none"
        />
        <select
          name="visibility"
          defaultValue="public"
          className="rounded-lg border border-border-subtle bg-void px-3 py-2 text-sm text-ice focus:border-cyan focus:outline-none"
        >
          <option value="public">Public</option>
          <option value="private">Private</option>
          <option value="invite_only">Invite-only</option>
        </select>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={pending}
          className="inline-flex items-center gap-1.5 rounded-lg border border-purple/60 bg-purple px-4 py-2 text-sm font-medium text-ice hover:bg-[#a063ff] disabled:opacity-50"
        >
          {pending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Plus className="h-4 w-4" />
          )}
          Create community
        </button>
      </div>
    </form>
  );
}

export function CreateChannelForm({
  communityId,
  slug,
}: {
  communityId: string;
  slug: string;
}) {
  const [state, action, pending] = useActionState(
    createChannelAction,
    INITIAL_STATE
  );

  return (
    <form
      action={action}
      className="space-y-2.5 rounded-xl border border-border-subtle bg-void/60 p-3"
    >
      <input type="hidden" name="communityId" value={communityId} />
      <input type="hidden" name="slug" value={slug} />
      <p className="font-mono text-[10px] uppercase tracking-widest text-soft">
        New Channel
      </p>

      {state.status !== "idle" && state.message ? (
        <p
          className={`flex items-center gap-1.5 text-[11px] ${
            state.status === "error" ? "text-danger" : "text-success"
          }`}
        >
          {state.status === "error" ? (
            <AlertCircle className="h-3 w-3 shrink-0" />
          ) : (
            <CheckCircle2 className="h-3 w-3 shrink-0" />
          )}
          {state.message}
        </p>
      ) : null}

      <input
        name="name"
        type="text"
        required
        placeholder="movie-talk"
        className="w-full rounded-lg border border-border-subtle bg-space px-2.5 py-1.5 font-mono text-xs text-ice placeholder:text-soft/50 focus:border-cyan focus:outline-none"
      />
      <div className="flex gap-1.5">
        <select
          name="type"
          defaultValue="text"
          className="flex-1 rounded-lg border border-border-subtle bg-space px-2 py-1.5 text-xs text-ice focus:border-cyan focus:outline-none"
        >
          <option value="text">Text</option>
          <option value="watch">Watch</option>
          <option value="voice">Voice</option>
        </select>
        <button
          type="submit"
          disabled={pending}
          className="rounded-lg border border-cyan/40 bg-cyan/15 px-2.5 py-1.5 text-xs font-medium text-cyan hover:bg-cyan/25 disabled:opacity-50"
        >
          {pending ? "…" : "Add"}
        </button>
      </div>
    </form>
  );
}
