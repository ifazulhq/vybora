"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import {
  ArrowLeft,
  BarChart3,
  Check,
  Copy,
  Film,
  Lock,
  LogOut,
  Mic,
  MonitorUp,
  Power,
  Send,
  Shield,
  Sparkles,
  Tv,
  Unlock,
  UserX,
  Users,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { ActionState } from "@/features/auth/actions";
import {
  createRoomInviteAction,
  endWatchRoomAction,
  kickParticipantAction,
  leaveWatchRoomAction,
  sendRoomMessageAction,
  toggleRoomLockAction,
  updateParticipantRoleAction,
  updatePlaybackAction,
} from "@/features/watch-rooms/actions";
import { YouTubeSyncPlayer } from "@/components/rooms/YouTubeSyncPlayer";
import { OfficialEmbedPlayer } from "@/components/rooms/OfficialEmbedPlayer";
import { RoomPollsPanel } from "@/components/rooms/RoomPollsPanel";
import { DeleteRoomButton } from "@/components/rooms/DeleteRoomButton";
import { ReportButton } from "@/components/moderation/ReportModal";
import { LoadingPanel, StatusBadge } from "@/components/ui/StatePatterns";
import { VirtualCinemaBackdrop } from "@/three/scenes/VirtualCinemaBackdrop";
import { useMotionPreference } from "@/hooks/useMotionPreference";

const LazyScreenSharePanel = dynamic(
  () =>
    import("@/components/rooms/ScreenSharePanel").then(
      (mod) => mod.ScreenSharePanel
    ),
  {
    ssr: false,
    loading: () => <LoadingPanel label="Loading WebRTC screen share…" />,
  }
);

const LazyVoiceVideoLounge = dynamic(
  () =>
    import("@/components/media/VoiceVideoLounge").then(
      (mod) => mod.VoiceVideoLounge
    ),
  {
    ssr: false,
    loading: () => <LoadingPanel label="Loading voice & video lounge…" />,
  }
);
import type {
  RoomMessageRow,
  RoomParticipantRow,
  RoomPlaybackStateRow,
  RoomPollRow,
  RoomPollVoteRow,
  RoomRole,
  WatchRoomRow,
} from "@/types/database";

type MemberProfile = {
  id: string;
  username: string | null;
  display_name: string;
};

interface WatchRoomClientProps {
  room: WatchRoomRow;
  currentUserId: string;
  myRole: RoomRole;
  initialPlayback: RoomPlaybackStateRow;
  initialParticipants: RoomParticipantRow[];
  initialMessages: RoomMessageRow[];
  initialPolls: RoomPollRow[];
  initialPollVotes: RoomPollVoteRow[];
  profileMap: Record<string, MemberProfile>;
}

const INITIAL_STATE: ActionState = { status: "idle" };

export function WatchRoomClient({
  room: initialRoom,
  currentUserId,
  myRole,
  initialPlayback,
  initialParticipants,
  initialMessages,
  initialPolls,
  initialPollVotes,
  profileMap: initialProfileMap,
}: WatchRoomClientProps) {
  const [room, setRoom] = useState<WatchRoomRow>(initialRoom);
  const [playback, setPlayback] = useState<RoomPlaybackStateRow>(initialPlayback);
  const [participants, setParticipants] =
    useState<RoomParticipantRow[]>(initialParticipants);
  const [messages, setMessages] = useState<RoomMessageRow[]>(initialMessages);
  const [profileMap, setProfileMap] =
    useState<Record<string, MemberProfile>>(initialProfileMap);

  const { reducedMotion } = useMotionPreference();
  const [tab, setTab] = useState<"chat" | "polls" | "members">("chat");
  const [mediaMode, setMediaMode] = useState<
    "youtube" | "embeds" | "screenshare" | "voice"
  >("youtube");
  const [cinemaMode, setCinemaMode] = useState(false);
  const [inviteCopied, setInviteCopied] = useState(false);
  const [commandError, setCommandError] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const canControl = myRole === "host" || myRole === "co_host";

  const [chatState, chatAction, sending] = useActionState(
    async (prev: ActionState, formData: FormData) => {
      const res = await sendRoomMessageAction(prev, formData);
      if (res.status === "success") {
        formRef.current?.reset();
      }
      return res;
    },
    INITIAL_STATE
  );

  // Realtime subscriptions for authoritative playback, roster & chat
  useEffect(() => {
    let supabase: ReturnType<typeof createClient>;
    try {
      supabase = createClient();
    } catch {
      return;
    }

    const channel = supabase
      .channel(`watch_room:${room.id}`)
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "room_playback_state",
          filter: `room_id=eq.${room.id}`,
        },
        (payload) => {
          const next = payload.new as RoomPlaybackStateRow;
          setPlayback((prev) => (next.version >= prev.version ? next : prev));
        }
      )
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "room_messages",
          filter: `room_id=eq.${room.id}`,
        },
        async (payload) => {
          const msg = payload.new as RoomMessageRow;
          setMessages((prev) =>
            prev.some((m) => m.id === msg.id) ? prev : [...prev, msg]
          );
          if (!profileMap[msg.sender_id]) {
            const { data } = await supabase
              .from("profiles")
              .select("id, username, display_name")
              .eq("id", msg.sender_id)
              .maybeSingle();
            if (data) setProfileMap((prev) => ({ ...prev, [data.id]: data }));
          }
        }
      )
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "room_participants",
          filter: `room_id=eq.${room.id}`,
        },
        async () => {
          const { data } = await supabase
            .from("room_participants")
            .select("*")
            .eq("room_id", room.id);
          if (data) {
            setParticipants(data);
            const missingIds = data
              .map((p) => p.user_id)
              .filter((id) => !profileMap[id]);
            if (missingIds.length > 0) {
              const { data: profs } = await supabase
                .from("profiles")
                .select("id, username, display_name")
                .in("id", missingIds);
              if (profs) {
                setProfileMap((prev) => ({
                  ...prev,
                  ...Object.fromEntries(profs.map((p) => [p.id, p])),
                }));
              }
            }
          }
        }
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [room.id]);

  const handlePlaybackCommand = async (payload: {
    status: "idle" | "playing" | "paused";
    positionSeconds: number;
    playbackRate?: number;
    youtubeVideoId?: string | null;
  }) => {
    setCommandError(null);
    const res = await updatePlaybackAction({ roomId: room.id, ...payload });
    if (!res.ok) {
      setCommandError(res.error ?? "Playback command failed.");
    } else {
      setPlayback((prev) => ({
        ...prev,
        status: payload.status,
        position_seconds: payload.positionSeconds,
        youtube_video_id:
          payload.youtubeVideoId !== undefined
            ? payload.youtubeVideoId
            : prev.youtube_video_id,
        version: res.version ?? prev.version + 1,
        updated_at: new Date().toISOString(),
      }));
    }
  };

  const handleCreateInvite = async () => {
    const res = await createRoomInviteAction(room.id);
    if (res.ok && res.token) {
      const url = `${window.location.origin}/rooms/${room.id}?invite=${res.token}`;
      await navigator.clipboard.writeText(url);
      setInviteCopied(true);
      window.setTimeout(() => setInviteCopied(false), 2000);
    }
  };

  const handleToggleLock = async () => {
    const next = !room.is_locked;
    setRoom((prev) => ({ ...prev, is_locked: next }));
    await toggleRoomLockAction(room.id, next);
  };

  return (
    <div className="space-y-4">
      {/* Compact room header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            href="/rooms"
            aria-label="Back to watch rooms"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border-subtle bg-space text-soft hover:text-ice"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="truncate font-display text-xl font-bold text-ice sm:text-2xl">
                {room.title}
              </h1>
              <StatusBadge tone="purple">{myRole.replace("_", "-")}</StatusBadge>
              <StatusBadge tone={room.is_locked ? "warning" : "cyan"}>
                {room.is_locked ? "Locked" : room.visibility}
              </StatusBadge>
            </div>
            <p className="font-mono text-[11px] text-soft">
              ROOM {room.code} · {participants.length}/{room.capacity} participants
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {canControl ? (
            <>
              <button
                type="button"
                onClick={() => void handleCreateInvite()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-cyan/45 bg-cyan/15 px-3 py-1.5 text-xs font-medium text-cyan hover:bg-cyan/25"
              >
                {inviteCopied ? (
                  <Check className="h-3.5 w-3.5" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                {inviteCopied ? "Copied link" : "Invite link"}
              </button>
              <button
                type="button"
                onClick={() => void handleToggleLock()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-border-strong bg-obsidian px-3 py-1.5 text-xs text-ice hover:bg-surface-elevated"
              >
                {room.is_locked ? (
                  <Unlock className="h-3.5 w-3.5" />
                ) : (
                  <Lock className="h-3.5 w-3.5" />
                )}
                {room.is_locked ? "Unlock" : "Lock"}
              </button>
            </>
          ) : null}

          <ReportButton targetType="room" targetId={room.id} label="Report" />

          {myRole === "host" ? (
            <>
              <button
                type="button"
                onClick={() => void endWatchRoomAction(room.id)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-warning/45 bg-warning/15 px-3 py-1.5 text-xs font-medium text-warning hover:bg-warning/25"
              >
                <Power className="h-3.5 w-3.5" />
                End room
              </button>
              <DeleteRoomButton
                roomId={room.id}
                roomTitle={room.title}
                redirectTo="/rooms"
                variant="header"
              />
            </>
          ) : (
            <button
              type="button"
              onClick={() => void leaveWatchRoomAction(room.id)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-border-subtle bg-obsidian px-3 py-1.5 text-xs text-soft hover:text-ice"
            >
              <LogOut className="h-3.5 w-3.5" />
              Leave
            </button>
          )}
        </div>
      </div>

      {commandError ? (
        <p role="alert" className="rounded-lg border border-danger/40 bg-danger/10 px-3 py-2 text-xs text-ice">
          {commandError}
        </p>
      ) : null}

      {/* Dominant player + secondary right panel */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="lg:col-span-8 space-y-3">
          {/* Explicit media mode switcher + opt-in Virtual Cinema toggle */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div
              role="tablist"
              aria-label="Room media mode"
              className="inline-flex flex-wrap rounded-xl border border-border-strong bg-space p-1"
            >
              <button
                role="tab"
                type="button"
                aria-selected={mediaMode === "youtube"}
                onClick={() => setMediaMode("youtube")}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  mediaMode === "youtube"
                    ? "bg-purple text-ice"
                    : "text-soft hover:text-ice"
                }`}
              >
                <Tv className="h-3.5 w-3.5" aria-hidden="true" />
                YouTube Sync
              </button>
              <button
                role="tab"
                type="button"
                aria-selected={mediaMode === "embeds"}
                onClick={() => setMediaMode("embeds")}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  mediaMode === "embeds"
                    ? "bg-purple/30 text-[#d8b4fe]"
                    : "text-soft hover:text-ice"
                }`}
              >
                <Film className="h-3.5 w-3.5" aria-hidden="true" />
                Vimeo / Twitch
              </button>
              <button
                role="tab"
                type="button"
                aria-selected={mediaMode === "screenshare"}
                onClick={() => setMediaMode("screenshare")}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  mediaMode === "screenshare"
                    ? "bg-cyan/20 text-cyan"
                    : "text-soft hover:text-ice"
                }`}
              >
                <MonitorUp className="h-3.5 w-3.5" aria-hidden="true" />
                Screen Share
              </button>
              <button
                role="tab"
                type="button"
                aria-selected={mediaMode === "voice"}
                onClick={() => setMediaMode("voice")}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  mediaMode === "voice"
                    ? "bg-pink/20 text-[#ff8fdc]"
                    : "text-soft hover:text-ice"
                }`}
              >
                <Mic className="h-3.5 w-3.5" aria-hidden="true" />
                Voice &amp; Video
              </button>
            </div>

            <button
              type="button"
              onClick={() => setCinemaMode((prev) => !prev)}
              aria-pressed={cinemaMode}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 font-mono text-[11px] transition-colors ${
                cinemaMode
                  ? "border-cyan/50 bg-cyan/15 text-cyan"
                  : "border-border-strong bg-space text-soft hover:text-ice"
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              {cinemaMode ? "Cinema: On" : "Cinema: Off"}
            </button>
          </div>

          <div
            className={
              cinemaMode
                ? "overflow-hidden rounded-2xl border border-purple/35 bg-void p-2 sm:p-3 portal-glow"
                : ""
            }
          >
            {mediaMode === "youtube" ? (
              <YouTubeSyncPlayer
                playback={playback}
                canControl={canControl}
                onCommand={handlePlaybackCommand}
              />
            ) : mediaMode === "embeds" ? (
              <OfficialEmbedPlayer />
            ) : mediaMode === "screenshare" ? (
              <LazyScreenSharePanel
                roomId={room.id}
                canPublishScreen={canControl}
              />
            ) : (
              <LazyVoiceVideoLounge
                roomId={room.id}
                title="Room Voice & Video"
              />
            )}

            {cinemaMode ? (
              <div className="mt-3">
                <VirtualCinemaBackdrop
                  participantCount={participants.length}
                  reducedMotion={reducedMotion}
                />
              </div>
            ) : null}
          </div>
        </div>

        <aside className="lg:col-span-4 flex flex-col rounded-2xl border border-border-subtle bg-space overflow-hidden min-h-[420px] max-h-[560px]">
          <div className="grid grid-cols-3 border-b border-border-subtle bg-void/60">
            <button
              type="button"
              onClick={() => setTab("chat")}
              className={`py-2.5 text-xs font-medium transition-colors ${
                tab === "chat"
                  ? "border-b-2 border-purple text-ice"
                  : "text-soft hover:text-ice"
              }`}
            >
              Chat ({messages.length})
            </button>
            <button
              type="button"
              onClick={() => setTab("polls")}
              className={`inline-flex items-center justify-center gap-1 py-2.5 text-xs font-medium transition-colors ${
                tab === "polls"
                  ? "border-b-2 border-pink text-ice"
                  : "text-soft hover:text-ice"
              }`}
            >
              <BarChart3 className="h-3.5 w-3.5" />
              Polls ({initialPolls.length})
            </button>
            <button
              type="button"
              onClick={() => setTab("members")}
              className={`inline-flex items-center justify-center gap-1 py-2.5 text-xs font-medium transition-colors ${
                tab === "members"
                  ? "border-b-2 border-cyan text-ice"
                  : "text-soft hover:text-ice"
              }`}
            >
              <Users className="h-3.5 w-3.5" />
              People ({participants.length})
            </button>
          </div>

          {tab === "polls" ? (
            <RoomPollsPanel
              roomId={room.id}
              currentUserId={currentUserId}
              canControl={canControl}
              polls={initialPolls}
              votes={initialPollVotes}
            />
          ) : tab === "chat" ? (
            <>
              <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
                {messages.length === 0 ? (
                  <p className="py-10 text-center text-xs text-soft">
                    No messages yet. Say hello!
                  </p>
                ) : (
                  messages.map((msg) => {
                    const sender = profileMap[msg.sender_id];
                    return (
                      <div key={msg.id} className="text-xs leading-relaxed">
                        <span className="font-semibold text-cyan mr-1.5">
                          {sender?.display_name || sender?.username || "Viewer"}:
                        </span>
                        <span className="text-[#e7e4f8] break-words">{msg.body}</span>
                      </div>
                    );
                  })
                )}
              </div>

              <div className="border-t border-border-subtle p-2.5">
                {chatState.status === "error" && chatState.message ? (
                  <p className="mb-1.5 text-[11px] text-danger">{chatState.message}</p>
                ) : null}
                <form ref={formRef} action={chatAction} className="flex gap-1.5">
                  <input type="hidden" name="roomId" value={room.id} />
                  <input
                    name="body"
                    type="text"
                    required
                    maxLength={1000}
                    placeholder="Send a room message…"
                    className="flex-1 rounded-lg border border-border-subtle bg-void px-3 py-2 text-xs text-ice placeholder:text-soft/50 focus:border-cyan focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={sending}
                    aria-label="Send room message"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-purple text-ice hover:bg-[#a063ff] disabled:opacity-50"
                  >
                    <Send className="h-3.5 w-3.5" />
                  </button>
                </form>
              </div>
            </>
          ) : (
            <div className="flex-1 overflow-y-auto p-3 space-y-2">
              {participants.map((p) => {
                const prof = profileMap[p.user_id];
                const isSelf = p.user_id === currentUserId;
                return (
                  <div
                    key={p.user_id}
                    className="flex items-center justify-between gap-2 rounded-lg bg-void/60 px-3 py-2"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-ice">
                        {prof?.display_name || "Viewer"}
                        {isSelf ? " (you)" : ""}
                      </p>
                      <p className="font-mono text-[10px] text-soft">
                        {p.role.replace("_", "-")}
                      </p>
                    </div>

                    <div className="flex items-center gap-1">
                      {myRole === "host" && p.role !== "host" ? (
                        <button
                          type="button"
                          onClick={() =>
                            void updateParticipantRoleAction(
                              room.id,
                              p.user_id,
                              p.role === "co_host" ? "viewer" : "co_host"
                            )
                          }
                          title={
                            p.role === "co_host"
                              ? "Demote to viewer"
                              : "Promote to co-host"
                          }
                          className="inline-flex h-7 w-7 items-center justify-center rounded text-soft hover:bg-ice/10 hover:text-cyan"
                        >
                          <Shield className="h-3.5 w-3.5" />
                        </button>
                      ) : null}

                      {canControl && p.role !== "host" && !isSelf ? (
                        <button
                          type="button"
                          onClick={() => void kickParticipantAction(room.id, p.user_id)}
                          title="Remove from room"
                          className="inline-flex h-7 w-7 items-center justify-center rounded text-soft hover:bg-danger/15 hover:text-danger"
                        >
                          <UserX className="h-3.5 w-3.5" />
                        </button>
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
