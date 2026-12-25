import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Compass, Globe, Search, Tv } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { EmptyState, StatusBadge } from "@/components/ui/StatePatterns";

export const metadata: Metadata = {
  title: "Discover",
  description: "Discover public watch rooms and communities on VYBORA.",
};

const PAGE_SIZE = 12;

export default async function DiscoverPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; type?: string; page?: string }>;
}) {
  const params = await searchParams;
  const query = (params.q ?? "").trim().slice(0, 80);
  const type =
    params.type === "rooms" || params.type === "communities" ? params.type : "all";
  const page = Math.max(1, Number.parseInt(params.page ?? "1", 10) || 1);
  const offset = (page - 1) * PAGE_SIZE;

  const supabase = await createClient();
  if (!supabase) return null;

  // Strictly query visibility = 'public' so private metadata never leaks
  const showRooms = type === "all" || type === "rooms";
  const showCommunities = type === "all" || type === "communities";

  const [roomsRes, communitiesRes] = await Promise.all([
    showRooms
      ? (() => {
          let req = supabase
            .from("watch_rooms")
            .select("id, code, title, description, category, capacity, created_at")
            .eq("visibility", "public")
            .eq("status", "active")
            .order("created_at", { ascending: false })
            .range(offset, offset + PAGE_SIZE - 1);
          if (query) {
            req = req.ilike("title", `%${query}%`);
          }
          return req;
        })()
      : Promise.resolve({ data: [] }),
    showCommunities
      ? (() => {
          let req = supabase
            .from("communities")
            .select("id, slug, name, description, created_at")
            .eq("visibility", "public")
            .order("created_at", { ascending: false })
            .range(offset, offset + PAGE_SIZE - 1);
          if (query) {
            req = req.ilike("name", `%${query}%`);
          }
          return req;
        })()
      : Promise.resolve({ data: [] }),
  ]);

  const rooms = roomsRes.data ?? [];
  const communities = communitiesRes.data ?? [];
  const hasMore = rooms.length === PAGE_SIZE || communities.length === PAGE_SIZE;

  return (
    <div className="space-y-8">
      <div>
        <StatusBadge tone="cyan">
          <Compass className="h-3 w-3" />
          Discovery
        </StatusBadge>
        <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-ice">
          Explore Public Spaces
        </h1>
        <p className="mt-1.5 text-sm text-soft">
          Browse active public watch rooms and communities. Private spaces are
          never indexed here.
        </p>
      </div>

      {/* Search & filter bar */}
      <form
        method="GET"
        action="/discover"
        className="flex flex-col gap-3 rounded-2xl border border-border-subtle bg-space p-4 sm:flex-row"
      >
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-soft"
            aria-hidden="true"
          />
          <input
            name="q"
            type="text"
            defaultValue={query}
            placeholder="Search public rooms or communities…"
            className="w-full rounded-lg border border-border-subtle bg-void py-2 pl-9 pr-3 text-sm text-ice placeholder:text-soft/50 focus:border-cyan focus:outline-none"
          />
        </div>
        <select
          name="type"
          defaultValue={type}
          aria-label="Filter type"
          className="rounded-lg border border-border-subtle bg-void px-3 py-2 text-sm text-ice focus:border-cyan focus:outline-none"
        >
          <option value="all">All spaces</option>
          <option value="rooms">Public watch rooms</option>
          <option value="communities">Public communities</option>
        </select>
        <button
          type="submit"
          className="rounded-lg border border-purple/60 bg-purple px-5 py-2 text-sm font-medium text-ice hover:bg-[#a063ff]"
        >
          Search
        </button>
      </form>

      {rooms.length === 0 && communities.length === 0 ? (
        <EmptyState
          title="No matching public spaces found"
          description={
            query
              ? "Try a broader search term or switch the filter to All spaces."
              : "Create a public watch room or community to see it listed here."
          }
          action={
            <Link
              href="/rooms"
              className="rounded-lg border border-border-strong bg-obsidian px-4 py-2 text-xs font-medium text-ice hover:bg-surface-elevated"
            >
              Create a room
            </Link>
          }
        />
      ) : null}

      {showRooms && rooms.length > 0 ? (
        <section className="space-y-3">
          <h2 className="font-mono text-xs uppercase tracking-widest text-purple">
            Public Watch Rooms ({rooms.length})
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {rooms.map((room) => (
              <Link
                key={room.id}
                href={`/rooms/${room.id}`}
                className="group flex flex-col justify-between rounded-2xl border border-border-subtle bg-space p-5 transition-colors hover:border-purple/50"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] text-soft">
                      {room.code}
                    </span>
                    <StatusBadge tone="purple">
                      <Tv className="h-3 w-3" />
                      {room.category}
                    </StatusBadge>
                  </div>
                  <h3 className="mt-3 font-display text-lg font-semibold text-ice group-hover:text-cyan transition-colors">
                    {room.title}
                  </h3>
                  <p className="mt-1.5 text-sm text-soft line-clamp-2">
                    {room.description || "Public synchronized watch room."}
                  </p>
                </div>
                <div className="mt-4 flex items-center justify-between font-mono text-xs text-cyan">
                  <span>Join (cap {room.capacity})</span>
                  <ArrowRight className="h-4 w-4" />
                </div>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {showCommunities && communities.length > 0 ? (
        <section className="space-y-3">
          <h2 className="font-mono text-xs uppercase tracking-widest text-cyan">
            Public Communities ({communities.length})
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {communities.map((comm) => (
              <Link
                key={comm.id}
                href={`/communities/${comm.slug}`}
                className="group flex flex-col justify-between rounded-2xl border border-border-subtle bg-space p-5 transition-colors hover:border-cyan/45"
              >
                <div>
                  <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-cyan">
                    <Globe className="h-3.5 w-3.5" />
                    /{comm.slug}
                  </span>
                  <h3 className="mt-3 font-display text-lg font-semibold text-ice group-hover:text-cyan transition-colors">
                    {comm.name}
                  </h3>
                  <p className="mt-1.5 text-sm text-soft line-clamp-2">
                    {comm.description || "Public VYBORA community."}
                  </p>
                </div>
                <div className="mt-4 flex items-center justify-between font-mono text-xs text-soft">
                  <span>View community</span>
                  <ArrowRight className="h-4 w-4 text-cyan" />
                </div>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {/* Pagination */}
      {(page > 1 || hasMore) ? (
        <div className="flex items-center justify-center gap-3 pt-2">
          {page > 1 ? (
            <Link
              href={`/discover?q=${encodeURIComponent(query)}&type=${type}&page=${page - 1}`}
              className="rounded-lg border border-border-strong bg-obsidian px-4 py-2 text-xs font-medium text-ice hover:bg-surface-elevated"
            >
              Previous
            </Link>
          ) : null}
          <span className="font-mono text-xs text-soft">Page {page}</span>
          {hasMore ? (
            <Link
              href={`/discover?q=${encodeURIComponent(query)}&type=${type}&page=${page + 1}`}
              className="rounded-lg border border-border-strong bg-obsidian px-4 py-2 text-xs font-medium text-ice hover:bg-surface-elevated"
            >
              Next
            </Link>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
