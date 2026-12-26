import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Globe, Lock, Tv } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { CreateRoomForm } from "@/components/rooms/CreateRoomForm";
import { DeleteRoomButton } from "@/components/rooms/DeleteRoomButton";
import { EmptyState, StatusBadge } from "@/components/ui/StatePatterns";

export const metadata: Metadata = {
  title: "Watch Rooms",
  description: "Create or join synchronized YouTube watch rooms on VYBORA.",
};

export default async function WatchRoomsPage() {
  const supabase = await createClient();
  if (!supabase) return null;

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const [{ data: myParticipations }, { data: publicRooms }] = await Promise.all([
    supabase
      .from("room_participants")
      .select("room_id, role")
      .eq("user_id", user.id),
    supabase
      .from("watch_rooms")
      .select("*")
      .eq("visibility", "public")
      .eq("status", "active")
      .order("created_at", { ascending: false })
      .limit(30),
  ]);

  const myRoomIds = (myParticipations ?? []).map((p) => p.room_id);
  const roleMap = Object.fromEntries(
    (myParticipations ?? []).map((p) => [p.room_id, p.role])
  );

  let myRooms: NonNullable<typeof publicRooms> = [];
  if (myRoomIds.length > 0) {
    const { data } = await supabase
      .from("watch_rooms")
      .select("*")
      .in("id", myRoomIds)
      .eq("status", "active")
      .order("updated_at", { ascending: false });
    myRooms = data ?? [];
  }

  const otherPublic = (publicRooms ?? []).filter((r) => !myRoomIds.includes(r.id));

  return (
    <div className="space-y-8">
      <div>
        <StatusBadge tone="purple">Watch Rooms</StatusBadge>
        <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-ice">
          Watch Together
        </h1>
        <p className="mt-1.5 text-sm text-soft">
          Synchronized official YouTube embeds with host/co-host controls,
          invite links, and live room chat.
        </p>
      </div>

      <CreateRoomForm />

      <section className="space-y-3">
        <h2 className="font-mono text-xs uppercase tracking-widest text-soft">
          Your Active Rooms ({myRooms.length})
        </h2>
        {myRooms.length === 0 ? (
          <EmptyState
            title="No active watch rooms"
            description="Create a private or public room above to start watching together."
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {myRooms.map((room) => {
              const isHost = room.host_id === user.id;
              return (
                <div
                  key={room.id}
                  className="group flex flex-col justify-between rounded-2xl border border-border-subtle bg-space p-5 transition-colors hover:border-purple/50"
                >
                  <Link href={`/rooms/${room.id}`} className="block">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-soft">
                        {room.visibility === "public" ? (
                          <Globe className="h-3.5 w-3.5 text-cyan" />
                        ) : (
                          <Lock className="h-3.5 w-3.5 text-purple" />
                        )}
                        {room.code}
                      </span>
                      <StatusBadge tone="cyan">
                        {(roleMap[room.id] ?? "viewer").replace("_", "-")}
                      </StatusBadge>
                    </div>
                    <h3 className="mt-3 font-display text-lg font-semibold text-ice group-hover:text-cyan transition-colors">
                      {room.title}
                    </h3>
                    <p className="mt-1 text-sm text-soft line-clamp-2">
                      {room.description || "Embedded YouTube Sync session."}
                    </p>
                  </Link>
                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-border-subtle/70 pt-3 font-mono text-xs text-soft">
                    <span>{room.visibility}</span>
                    <div className="flex items-center gap-2">
                      {isHost ? (
                        <DeleteRoomButton
                          roomId={room.id}
                          roomTitle={room.title}
                          variant="inline"
                        />
                      ) : null}
                      <Link
                        href={`/rooms/${room.id}`}
                        aria-label={`Open room ${room.title}`}
                        className="inline-flex items-center gap-1 text-cyan hover:text-mint"
                      >
                        <span>Open</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {otherPublic.length > 0 ? (
        <section className="space-y-3">
          <h2 className="font-mono text-xs uppercase tracking-widest text-soft">
            Public Active Rooms
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {otherPublic.map((room) => (
              <Link
                key={room.id}
                href={`/rooms/${room.id}`}
                className="group flex flex-col justify-between rounded-2xl border border-border-subtle bg-space/70 p-5 transition-colors hover:border-cyan/45"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] text-soft">
                      {room.code}
                    </span>
                    <StatusBadge tone="purple">
                      <Tv className="h-3 w-3" />
                      YouTube Sync
                    </StatusBadge>
                  </div>
                  <h3 className="mt-3 font-display text-lg font-semibold text-ice group-hover:text-cyan">
                    {room.title}
                  </h3>
                  <p className="mt-1 text-sm text-soft line-clamp-2">
                    {room.description || "Public watch room."}
                  </p>
                </div>
                <div className="mt-4 flex items-center justify-between font-mono text-xs text-cyan">
                  <span>Join room</span>
                  <ArrowRight className="h-4 w-4" />
                </div>
              </Link>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
