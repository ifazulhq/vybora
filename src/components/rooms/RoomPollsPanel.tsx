"use client";

import { useActionState, useRef } from "react";
import { AlertCircle, BarChart3, Lock, Plus } from "lucide-react";
import type { ActionState } from "@/features/auth/actions";
import {
  closePollAction,
  createPollAction,
  votePollAction,
} from "@/features/polls/actions";
import type { RoomPollRow, RoomPollVoteRow } from "@/types/database";

const INITIAL_STATE: ActionState = { status: "idle" };

interface RoomPollsPanelProps {
  roomId: string;
  currentUserId: string;
  canControl: boolean;
  polls: RoomPollRow[];
  votes: RoomPollVoteRow[];
}

export function RoomPollsPanel({
  roomId,
  currentUserId,
  canControl,
  polls,
  votes,
}: RoomPollsPanelProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const [state, createAction, creating] = useActionState(
    async (prev: ActionState, formData: FormData) => {
      const res = await createPollAction(prev, formData);
      if (res.status === "success") formRef.current?.reset();
      return res;
    },
    INITIAL_STATE
  );

  return (
    <div className="flex flex-1 flex-col overflow-y-auto p-3 space-y-3">
      {canControl ? (
        <form
          ref={formRef}
          action={createAction}
          className="space-y-2 rounded-xl border border-border-subtle bg-void/60 p-3"
        >
          <input type="hidden" name="roomId" value={roomId} />
          <p className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-soft">
            <Plus className="h-3 w-3 text-cyan" />
            New Poll
          </p>
          {state.status === "error" && state.message ? (
            <p className="flex items-center gap-1 text-[11px] text-danger">
              <AlertCircle className="h-3 w-3 shrink-0" />
              {state.message}
            </p>
          ) : null}
          <input
            name="question"
            type="text"
            required
            placeholder="What should we watch next?"
            className="w-full rounded-lg border border-border-subtle bg-space px-2.5 py-1.5 text-xs text-ice placeholder:text-soft/50 focus:border-cyan focus:outline-none"
          />
          <textarea
            name="options"
            rows={2}
            required
            placeholder={"One option per line (2–5)\nSci-Fi Short\nAnime Episode"}
            className="w-full rounded-lg border border-border-subtle bg-space px-2.5 py-1.5 text-xs text-ice placeholder:text-soft/50 focus:border-cyan focus:outline-none"
          />
          <button
            type="submit"
            disabled={creating}
            className="w-full rounded-lg border border-purple/50 bg-purple/25 py-1.5 text-xs font-medium text-ice hover:bg-purple/40 disabled:opacity-50"
          >
            {creating ? "Creating…" : "Create poll"}
          </button>
        </form>
      ) : null}

      {polls.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-2 py-8 text-center">
          <BarChart3 className="h-5 w-5 text-soft" aria-hidden="true" />
          <p className="text-xs text-soft">No polls yet in this room.</p>
        </div>
      ) : (
        polls.map((poll) => {
          const pollVotes = votes.filter((v) => v.poll_id === poll.id);
          const total = pollVotes.length;
          const myVote = pollVotes.find((v) => v.user_id === currentUserId);
          const options = Array.isArray(poll.options) ? poll.options : [];

          return (
            <div
              key={poll.id}
              className="rounded-xl border border-border-subtle bg-void/60 p-3 space-y-2"
            >
              <div className="flex items-start justify-between gap-2">
                <p className="text-xs font-semibold text-ice">{poll.question}</p>
                {!poll.is_open ? (
                  <span className="inline-flex items-center gap-1 rounded bg-obsidian px-1.5 py-0.5 font-mono text-[10px] text-soft shrink-0">
                    <Lock className="h-2.5 w-2.5" />
                    Closed
                  </span>
                ) : null}
              </div>

              <div className="space-y-1.5">
                {options.map((opt, idx) => {
                  const count = pollVotes.filter((v) => v.option_index === idx).length;
                  const pct = total > 0 ? Math.round((count / total) * 100) : 0;
                  const selected = myVote?.option_index === idx;

                  return (
                    <form key={`${poll.id}-${idx}`} action={votePollAction}>
                      <input type="hidden" name="pollId" value={poll.id} />
                      <input type="hidden" name="roomId" value={roomId} />
                      <input type="hidden" name="optionIndex" value={idx} />
                      <button
                        type="submit"
                        disabled={!poll.is_open}
                        className={`relative w-full overflow-hidden rounded-lg border px-2.5 py-1.5 text-left text-[11px] transition-colors disabled:cursor-default ${
                          selected
                            ? "border-cyan/60 text-ice"
                            : "border-border-subtle text-soft hover:border-border-strong hover:text-ice"
                        }`}
                      >
                        <span
                          className={`absolute inset-y-0 left-0 ${
                            selected ? "bg-cyan/20" : "bg-purple/15"
                          }`}
                          style={{ width: `${pct}%` }}
                          aria-hidden="true"
                        />
                        <span className="relative flex items-center justify-between gap-2">
                          <span className="truncate">{opt}</span>
                          <span className="font-mono text-[10px] shrink-0">
                            {count} ({pct}%)
                          </span>
                        </span>
                      </button>
                    </form>
                  );
                })}
              </div>

              <div className="flex items-center justify-between pt-1 font-mono text-[10px] text-soft">
                <span>{total} vote{total === 1 ? "" : "s"}</span>
                {canControl && poll.is_open ? (
                  <form action={closePollAction}>
                    <input type="hidden" name="pollId" value={poll.id} />
                    <input type="hidden" name="roomId" value={roomId} />
                    <button type="submit" className="text-warning hover:underline">
                      Close poll
                    </button>
                  </form>
                ) : null}
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}
