import type { Metadata } from "next";
import { Bookmark, ExternalLink, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import {
  deleteWatchlistAction,
  deleteWatchlistItemAction,
} from "@/features/watchlists/actions";
import {
  AddWatchlistItemForm,
  CreateWatchlistForm,
} from "@/components/watchlists/WatchlistForms";
import { EmptyState, StatusBadge } from "@/components/ui/StatePatterns";

export const metadata: Metadata = {
  title: "Watchlists",
  description: "Personal and public YouTube watchlists on VYBORA.",
};

export default async function WatchlistsPage() {
  const supabase = await createClient();
  if (!supabase) return null;

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: lists } = await supabase
    .from("watchlists")
    .select("*")
    .order("updated_at", { ascending: false })
    .limit(30);

  const watchlists = lists ?? [];
  const listIds = watchlists.map((l) => l.id);

  const { data: items } =
    listIds.length > 0
      ? await supabase
          .from("watchlist_items")
          .select("*")
          .in("watchlist_id", listIds)
          .order("created_at", { ascending: true })
      : { data: [] };

  const allItems = items ?? [];

  return (
    <div className="space-y-8">
      <div>
        <StatusBadge tone="purple">
          <Bookmark className="h-3 w-3" />
          Watchlists
        </StatusBadge>
        <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-ice">
          Collaborative Watchlists
        </h1>
        <p className="mt-1.5 text-sm text-soft">
          Save YouTube links for future watch parties. Private watchlists are
          visible only to you.
        </p>
      </div>

      <CreateWatchlistForm />

      {watchlists.length === 0 ? (
        <EmptyState
          title="No watchlists yet"
          description="Create your first watchlist above to organize videos for watch nights."
        />
      ) : (
        <div className="grid gap-5">
          {watchlists.map((list) => {
            const listItems = allItems.filter((i) => i.watchlist_id === list.id);
            const isOwner = list.owner_id === user.id;

            return (
              <section
                key={list.id}
                className="rounded-2xl border border-border-subtle bg-space p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="font-display text-lg font-semibold text-ice">
                        {list.title}
                      </h2>
                      <StatusBadge tone={list.visibility === "public" ? "cyan" : "neutral"}>
                        {list.visibility}
                      </StatusBadge>
                    </div>
                    {list.description ? (
                      <p className="mt-1 text-xs text-soft">{list.description}</p>
                    ) : null}
                  </div>
                  {isOwner ? (
                    <form action={deleteWatchlistAction}>
                      <input type="hidden" name="watchlistId" value={list.id} />
                      <button
                        type="submit"
                        aria-label="Delete watchlist"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-soft hover:bg-danger/15 hover:text-danger"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </form>
                  ) : null}
                </div>

                {listItems.length > 0 ? (
                  <ul className="mt-4 space-y-2">
                    {listItems.map((item) => (
                      <li
                        key={item.id}
                        className="flex items-center justify-between gap-3 rounded-lg bg-void/60 px-3 py-2 text-xs"
                      >
                        <div className="min-w-0">
                          <p className="truncate font-medium text-ice">{item.title}</p>
                          <p className="font-mono text-[10px] text-soft">
                            ID: {item.youtube_video_id}
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <a
                            href={`https://www.youtube.com/watch?v=${item.youtube_video_id}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded border border-border-subtle bg-space px-2 py-1 text-[11px] text-cyan hover:border-cyan/40"
                          >
                            <ExternalLink className="h-3 w-3" />
                            YouTube
                          </a>
                          {isOwner ? (
                            <form action={deleteWatchlistItemAction}>
                              <input type="hidden" name="itemId" value={item.id} />
                              <button
                                type="submit"
                                aria-label="Remove item"
                                className="inline-flex h-7 w-7 items-center justify-center rounded text-soft hover:bg-danger/15 hover:text-danger"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </form>
                          ) : null}
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-4 text-xs text-soft">No videos saved yet.</p>
                )}

                {isOwner ? <AddWatchlistItemForm watchlistId={list.id} /> : null}
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
