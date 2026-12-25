import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Lock } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { WatchRoomClient } from "@/components/rooms/WatchRoomClient";
import { StatusBadge } from "@/components/ui/StatePatterns";
import type {
  RoomPlaybackStateRow,
  RoomPollVoteRow,
  RoomRole,
} from "@/types/database";

export const metadata: Metadata = {
  title: "Watch Room",
  description: "Live synchronized YouTube watch room on VYBORA.",
};

const JOIN_ERROR_LABELS: Record<string, string> = {
  locked: "This room is currently locked by the host.",
  full: "This room has reached its participant capacity.",
  ended: "This watch room has ended.",
  invite_required: "This room is private. Ask the host for an invite link.",
  invalid_invite: "That invite link is invalid.",
  invite_expired: "That invite link has expired.",
  invite_exhausted: "That invite link has reached its maximum uses.",
};

export default async function WatchRoomPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ invite?: string }>;
}) {
  const { id } = await params;
  const { invite } = await searchParams;

  const supabase = await createClient();
  if (!supabase) return null;

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  // Attempt atomic admission through SECURITY DEFINER RPC (handles private/invite/lock/capacity)
  const { data: joinResult } = await supabase.rpc("join_watch_room", {
    p_room_id: id,
    p_invite_token: invite ?? null,
  });

  if (joinResult !== "joined") {
    if (joinResult === "not_found") notFound();
    return (
      <div className="mx-auto flex max-w-md flex-col items-center justify-center rounded-2xl border border-border-strong bg-space p-8 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-warning/40 bg-warning/10 text-warning">
          <Lock className="h-5 w-5" />
        </div>
        <StatusBadge tone="warning">Access restricted</StatusBadge>
        <h1 className="mt-3 font-display text-2xl font-bold text-ice">
          Cannot join this room
        </h1>
        <p className="mt-2 text-sm text-soft">
          {JOIN_ERROR_LABELS[String(joinResult)] ??
            "You do not have permission to join this watch room."}
        </p>
        <Link
          href="/rooms"
          className="mt-6 rounded-lg border border-border-strong bg-obsidian px-4 py-2 text-xs font-medium text-ice hover:bg-surface-elevated"
        >
          Back to watch rooms
        </Link>
      </div>
    );
  }

  const [
    { data: room },
    { data: playbackRow },
    { data: participants },
    { data: messages },
    { data: polls },
  ] = await Promise.all([
    supabase.from("watch_rooms").select("*").eq("id", id).maybeSingle(),
    supabase.from("room_playback_state").select("*").eq("room_id", id).maybeSingle(),
    supabase.from("room_participants").select("*").eq("room_id", id),
    supabase
      .from("room_messages")
      .select("*")
      .eq("room_id", id)
      .order("created_at", { ascending: false })
      .limit(50),
    supabase
      .from("room_polls")
      .select("*")
      .eq("room_id", id)
      .order("created_at", { ascending: false })
      .limit(20),
  ]);

  if (!room) notFound();

  const pollList = polls ?? [];
  const pollIds = pollList.map((p) => p.id);
  let pollVotes: RoomPollVoteRow[] = [];
  if (pollIds.length > 0) {
    const { data: voteRows } = await supabase
      .from("room_poll_votes")
      .select("*")
      .in("poll_id", pollIds);
    pollVotes = voteRows ?? [];
  }

  const participantList = participants ?? [];
  const myParticipant = participantList.find((p) => p.user_id === user.id);
  const myRole: RoomRole = myParticipant?.role ?? "viewer";

  const userIds = Array.from(
    new Set([
      ...participantList.map((p) => p.user_id),
      ...(messages ?? []).map((m) => m.sender_id),
    ])
  );

  const { data: profiles } =
    userIds.length > 0
      ? await supabase
          .from("profiles")
          .select("id, username, display_name")
          .in("id", userIds)
      : { data: [] };

  const profileMap = Object.fromEntries((profiles ?? []).map((p) => [p.id, p]));

  const initialPlayback: RoomPlaybackStateRow = playbackRow ?? {
    room_id: room.id,
    provider: "youtube",
    youtube_video_id: null,
    status: "idle",
    position_seconds: 0,
    playback_rate: 1,
    version: 0,
    updated_by: null,
    updated_at: new Date().toISOString(),
  };

  return (
    <WatchRoomClient
      room={room}
      currentUserId={user.id}
      myRole={myRole}
      initialPlayback={initialPlayback}
      initialParticipants={participantList}
      initialMessages={(messages ?? []).reverse()}
      initialPolls={pollList}
      initialPollVotes={pollVotes}
      profileMap={profileMap}
    />
  );
}
