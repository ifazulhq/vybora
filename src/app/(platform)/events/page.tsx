import type { Metadata } from "next";
import { Calendar, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { deleteEventAction, rsvpEventAction } from "@/features/events/actions";
import { CreateEventForm } from "@/components/events/CreateEventForm";
import { EmptyState, StatusBadge } from "@/components/ui/StatePatterns";

export const metadata: Metadata = {
  title: "Events",
  description: "Scheduled watch parties and community events on VYBORA.",
};

export default async function EventsPage() {
  const supabase = await createClient();
  if (!supabase) return null;

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: events } = await supabase
    .from("events")
    .select("*")
    .order("starts_at", { ascending: true })
    .limit(40);

  const eventList = events ?? [];
  const eventIds = eventList.map((e) => e.id);

  const { data: rsvps } =
    eventIds.length > 0
      ? await supabase
          .from("event_rsvps")
          .select("event_id, user_id, status")
          .in("event_id", eventIds)
      : { data: [] };

  const allRsvps = rsvps ?? [];

  return (
    <div className="space-y-8">
      <div>
        <StatusBadge tone="pink">
          <Calendar className="h-3 w-3" />
          Events
        </StatusBadge>
        <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-ice">
          Scheduled Events &amp; RSVP
        </h1>
        <p className="mt-1.5 text-sm text-soft">
          Plan upcoming watch parties and see who is joining.
        </p>
      </div>

      <CreateEventForm />

      {eventList.length === 0 ? (
        <EmptyState
          title="No upcoming events"
          description="Schedule the first watch party or community hangout above."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {eventList.map((ev) => {
            const evRsvps = allRsvps.filter((r) => r.event_id === ev.id);
            const goingCount = evRsvps.filter((r) => r.status === "going").length;
            const myRsvp = evRsvps.find((r) => r.user_id === user.id)?.status;
            const isHost = ev.host_id === user.id;

            return (
              <article
                key={ev.id}
                className="flex flex-col justify-between rounded-2xl border border-border-subtle bg-space p-5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <StatusBadge tone={ev.visibility === "public" ? "cyan" : "purple"}>
                      {ev.category}
                    </StatusBadge>
                    <span className="font-mono text-[11px] text-soft">
                      {new Date(ev.starts_at).toLocaleString([], {
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                  <h2 className="mt-3 font-display text-lg font-semibold text-ice">
                    {ev.title}
                  </h2>
                  {ev.description ? (
                    <p className="mt-1.5 text-sm text-soft">{ev.description}</p>
                  ) : null}
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle pt-4">
                  <span className="font-mono text-xs text-soft">
                    {goingCount} going
                  </span>
                  <div className="flex items-center gap-1.5">
                    <form action={rsvpEventAction}>
                      <input type="hidden" name="eventId" value={ev.id} />
                      <input
                        type="hidden"
                        name="status"
                        value={myRsvp === "going" ? "remove" : "going"}
                      />
                      <button
                        type="submit"
                        className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                          myRsvp === "going"
                            ? "border-success/50 bg-success/15 text-success"
                            : "border-border-strong bg-obsidian text-ice hover:bg-surface-elevated"
                        }`}
                      >
                        {myRsvp === "going" ? "Going ✓" : "RSVP Going"}
                      </button>
                    </form>
                    <form action={rsvpEventAction}>
                      <input type="hidden" name="eventId" value={ev.id} />
                      <input
                        type="hidden"
                        name="status"
                        value={myRsvp === "interested" ? "remove" : "interested"}
                      />
                      <button
                        type="submit"
                        className={`rounded-lg border px-3 py-1.5 text-xs transition-colors ${
                          myRsvp === "interested"
                            ? "border-cyan/50 bg-cyan/15 text-cyan"
                            : "border-border-subtle bg-void text-soft hover:text-ice"
                        }`}
                      >
                        Interested
                      </button>
                    </form>
                    {isHost ? (
                      <form action={deleteEventAction}>
                        <input type="hidden" name="eventId" value={ev.id} />
                        <button
                          type="submit"
                          aria-label="Delete event"
                          title="Delete event"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-soft hover:bg-danger/15 hover:text-danger"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </form>
                    ) : null}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
