"use client";

import { useActionState, useRef } from "react";
import { AlertCircle, CheckCircle2, ListPlus, Loader2, Plus } from "lucide-react";
import type { ActionState } from "@/features/auth/actions";
import {
  addWatchlistItemAction,
  createWatchlistAction,
} from "@/features/watchlists/actions";

const INITIAL_STATE: ActionState = { status: "idle" };

export function CreateWatchlistForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const [state, action, pending] = useActionState(
    async (prev: ActionState, formData: FormData) => {
      const res = await createWatchlistAction(prev, formData);
      if (res.status === "success") formRef.current?.reset();
      return res;
    },
    INITIAL_STATE
  );

  return (
    <form
      ref={formRef}
      action={action}
      className="space-y-3 rounded-2xl border border-border-subtle bg-space p-5"
    >
      <div>
        <h2 className="font-display text-base font-semibold text-ice">
          Create a watchlist
        </h2>
        <p className="text-xs text-soft">
          Queue embeddable YouTube picks for upcoming watch parties.
        </p>
      </div>

      {state.status !== "idle" && state.message ? (
        <p
          role={state.status === "error" ? "alert" : "status"}
          className={`flex items-center gap-1.5 text-xs ${
            state.status === "error" ? "text-danger" : "text-success"
          }`}
        >
          {state.status === "error" ? (
            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          ) : (
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
          )}
          {state.message}
        </p>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-3">
        <input
          name="title"
          type="text"
          required
          placeholder="Sci-Fi Weekend Picks"
          className="rounded-lg border border-border-subtle bg-void px-3.5 py-2 text-sm text-ice placeholder:text-soft/50 focus:border-cyan focus:outline-none"
        />
        <input
          name="description"
          type="text"
          placeholder="Description (optional)"
          className="rounded-lg border border-border-subtle bg-void px-3.5 py-2 text-sm text-ice placeholder:text-soft/50 focus:border-cyan focus:outline-none"
        />
        <select
          name="visibility"
          defaultValue="private"
          className="rounded-lg border border-border-subtle bg-void px-3 py-2 text-sm text-ice focus:border-cyan focus:outline-none"
        >
          <option value="private">Private</option>
          <option value="public">Public</option>
        </select>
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
            <ListPlus className="h-4 w-4" />
          )}
          Create watchlist
        </button>
      </div>
    </form>
  );
}

export function AddWatchlistItemForm({ watchlistId }: { watchlistId: string }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [state, action, pending] = useActionState(
    async (prev: ActionState, formData: FormData) => {
      const res = await addWatchlistItemAction(prev, formData);
      if (res.status === "success") formRef.current?.reset();
      return res;
    },
    INITIAL_STATE
  );

  return (
    <form ref={formRef} action={action} className="mt-3 space-y-2">
      <input type="hidden" name="watchlistId" value={watchlistId} />
      {state.status === "error" && state.message ? (
        <p className="text-xs text-danger">{state.message}</p>
      ) : null}
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          name="title"
          type="text"
          required
          placeholder="Video title"
          className="flex-1 rounded-lg border border-border-subtle bg-void px-3 py-1.5 text-xs text-ice placeholder:text-soft/50 focus:border-cyan focus:outline-none"
        />
        <input
          name="youtubeInput"
          type="text"
          required
          placeholder="YouTube URL or ID"
          className="flex-1 rounded-lg border border-border-subtle bg-void px-3 py-1.5 font-mono text-xs text-ice placeholder:text-soft/50 focus:border-cyan focus:outline-none"
        />
        <button
          type="submit"
          disabled={pending}
          className="inline-flex items-center justify-center gap-1 rounded-lg border border-cyan/45 bg-cyan/15 px-3 py-1.5 text-xs font-medium text-cyan hover:bg-cyan/25 disabled:opacity-50"
        >
          <Plus className="h-3.5 w-3.5" />
          Add
        </button>
      </div>
    </form>
  );
}
