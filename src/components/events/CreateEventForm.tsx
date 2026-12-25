"use client";

import { useActionState, useRef } from "react";
import { AlertCircle, CalendarPlus, CheckCircle2, Loader2 } from "lucide-react";
import type { ActionState } from "@/features/auth/actions";
import { createEventAction } from "@/features/events/actions";

const INITIAL_STATE: ActionState = { status: "idle" };

export function CreateEventForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const [state, action, pending] = useActionState(
    async (prev: ActionState, formData: FormData) => {
      const res = await createEventAction(prev, formData);
      if (res.status === "success") {
        formRef.current?.reset();
      }
      return res;
    },
    INITIAL_STATE
  );

  return (
    <form
      ref={formRef}
      action={action}
      className="space-y-4 rounded-2xl border border-border-subtle bg-space p-5"
    >
      <div>
        <h2 className="font-display text-base font-semibold text-ice">
          Schedule an event
        </h2>
        <p className="text-xs text-soft">
          Let friends and communities RSVP ahead of your watch party or meetup.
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

      <div className="grid gap-3 sm:grid-cols-2">
        <input
          name="title"
          type="text"
          required
          placeholder="Neon Nexus Anime Night"
          className="rounded-lg border border-border-subtle bg-void px-3.5 py-2 text-sm text-ice placeholder:text-soft/50 focus:border-cyan focus:outline-none"
        />
        <input
          name="startsAt"
          type="datetime-local"
          required
          aria-label="Event start time"
          className="rounded-lg border border-border-subtle bg-void px-3.5 py-2 font-mono text-sm text-ice focus:border-cyan focus:outline-none"
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <input
          name="description"
          type="text"
          placeholder="Short event details (optional)"
          className="sm:col-span-1 rounded-lg border border-border-subtle bg-void px-3.5 py-2 text-sm text-ice placeholder:text-soft/50 focus:border-cyan focus:outline-none"
        />
        <select
          name="category"
          defaultValue="Watch Party"
          className="rounded-lg border border-border-subtle bg-void px-3 py-2 text-sm text-ice focus:border-cyan focus:outline-none"
        >
          <option value="Watch Party">Watch Party</option>
          <option value="Community">Community</option>
          <option value="Gaming">Gaming</option>
          <option value="Music">Music</option>
          <option value="Creative">Creative</option>
        </select>
        <select
          name="visibility"
          defaultValue="public"
          className="rounded-lg border border-border-subtle bg-void px-3 py-2 text-sm text-ice focus:border-cyan focus:outline-none"
        >
          <option value="public">Public</option>
          <option value="private">Private</option>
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
            <CalendarPlus className="h-4 w-4" />
          )}
          Schedule event
        </button>
      </div>
    </form>
  );
}
