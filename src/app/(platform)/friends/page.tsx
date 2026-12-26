import type { Metadata } from "next";
import { Ban, Check, UserMinus, X } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import {
  blockUserAction,
  removeFriendAction,
  respondFriendRequestAction,
  unblockUserAction,
} from "@/features/social/actions";
import { AddFriendForm } from "@/components/social/AddFriendForm";
import { ReportButton } from "@/components/moderation/ReportModal";
import { EmptyState, StatusBadge } from "@/components/ui/StatePatterns";
import { UserAvatar } from "@/components/profile/UserAvatar";
import type { ProfileRow } from "@/types/database";

export const metadata: Metadata = {
  title: "Friends",
  description: "Manage friends, requests, presence, and blocks on VYBORA.",
};

const STATUS_DOT: Record<string, string> = {
  online: "bg-success",
  idle: "bg-warning",
  dnd: "bg-danger",
  offline: "bg-soft",
};

export default async function FriendsPage() {
  const supabase = await createClient();
  if (!supabase) return null;

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const [{ data: friendships }, { data: requests }, { data: blocks }] =
    await Promise.all([
      supabase
        .from("friendships")
        .select("*")
        .or(`user_a_id.eq.${user.id},user_b_id.eq.${user.id}`),
      supabase
        .from("friend_requests")
        .select("*")
        .eq("status", "pending")
        .or(`sender_id.eq.${user.id},receiver_id.eq.${user.id}`)
        .order("created_at", { ascending: false }),
      supabase.from("blocks").select("*").eq("blocker_id", user.id),
    ]);

  const friendIds = (friendships ?? []).map((f) =>
    f.user_a_id === user.id ? f.user_b_id : f.user_a_id
  );
  const requestUserIds = (requests ?? []).map((r) =>
    r.sender_id === user.id ? r.receiver_id : r.sender_id
  );
  const blockedIds = (blocks ?? []).map((b) => b.blocked_id);

  const lookupIds = Array.from(
    new Set([...friendIds, ...requestUserIds, ...blockedIds])
  );

  let profiles: Pick<
    ProfileRow,
    "id" | "username" | "display_name" | "avatar_url" | "status" | "presence_visible"
  >[] = [];

  if (lookupIds.length > 0) {
    const { data } = await supabase
      .from("profiles")
      .select("id, username, display_name, avatar_url, status, presence_visible")
      .in("id", lookupIds);
    profiles = data ?? [];
  }

  const profileMap = Object.fromEntries(profiles.map((p) => [p.id, p]));
  const incoming = (requests ?? []).filter((r) => r.receiver_id === user.id);
  const outgoing = (requests ?? []).filter((r) => r.sender_id === user.id);

  return (
    <div className="space-y-8">
      <div>
        <StatusBadge tone="cyan">Social Graph</StatusBadge>
        <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-ice">
          Friends &amp; Requests
        </h1>
        <p className="mt-1.5 text-sm text-soft">
          Connect with friends, manage presence visibility, and enforce blocks.
        </p>
      </div>

      <AddFriendForm />

      {/* Incoming requests */}
      {incoming.length > 0 ? (
        <section className="space-y-3">
          <h2 className="font-mono text-xs uppercase tracking-widest text-cyan">
            Incoming Requests ({incoming.length})
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {incoming.map((req) => {
              const sender = profileMap[req.sender_id];
              return (
                <div
                  key={req.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-cyan/30 bg-space p-4"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-ice">
                      {sender?.display_name || "VYBORA User"}
                    </p>
                    <p className="truncate font-mono text-xs text-soft">
                      {sender?.username ? `@${sender.username}` : req.sender_id.slice(0, 8)}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <form action={respondFriendRequestAction}>
                      <input type="hidden" name="requestId" value={req.id} />
                      <input type="hidden" name="decision" value="accept" />
                      <button
                        type="submit"
                        aria-label="Accept request"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-success/40 bg-success/15 text-success hover:bg-success/25"
                      >
                        <Check className="h-4 w-4" />
                      </button>
                    </form>
                    <form action={respondFriendRequestAction}>
                      <input type="hidden" name="requestId" value={req.id} />
                      <input type="hidden" name="decision" value="decline" />
                      <button
                        type="submit"
                        aria-label="Decline request"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border-strong bg-obsidian text-soft hover:text-danger"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </form>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      ) : null}

      {/* Friends list */}
      <section className="space-y-3">
        <h2 className="font-mono text-xs uppercase tracking-widest text-soft">
          Your Friends ({friendIds.length})
        </h2>
        {friendIds.length === 0 ? (
          <EmptyState
            title="No friends added yet"
            description="Send a friend request by username above to start building your circle."
          />
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {friendIds.map((fid) => {
              const friend = profileMap[fid];
              const visibleStatus = friend?.presence_visible
                ? friend.status
                : "offline";
              return (
                <div
                  key={fid}
                  className="flex items-center justify-between gap-3 rounded-xl border border-border-subtle bg-space p-4"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="relative shrink-0">
                      <UserAvatar
                        src={friend?.avatar_url ?? null}
                        name={friend?.display_name || "?"}
                        size="md"
                      />
                      <span
                        className={`absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-space ${
                          STATUS_DOT[visibleStatus] ?? "bg-soft"
                        }`}
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-ice">
                        {friend?.display_name || "Friend"}
                      </p>
                      <p className="truncate font-mono text-xs text-soft">
                        {friend?.username ? `@${friend.username}` : fid.slice(0, 8)} ·{" "}
                        {visibleStatus}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    <form action={removeFriendAction}>
                      <input type="hidden" name="friendId" value={fid} />
                      <button
                        type="submit"
                        title="Remove friend"
                        aria-label="Remove friend"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-soft hover:bg-ice/10 hover:text-ice"
                      >
                        <UserMinus className="h-4 w-4" />
                      </button>
                    </form>
                    <form action={blockUserAction}>
                      <input type="hidden" name="targetId" value={fid} />
                      <button
                        type="submit"
                        title="Block user"
                        aria-label="Block user"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-soft hover:bg-danger/15 hover:text-danger"
                      >
                        <Ban className="h-4 w-4" />
                      </button>
                    </form>
                    <ReportButton targetType="user" targetId={fid} label="Report user" compact />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Outgoing requests */}
      {outgoing.length > 0 ? (
        <section className="space-y-3">
          <h2 className="font-mono text-xs uppercase tracking-widest text-soft">
            Pending Sent ({outgoing.length})
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {outgoing.map((req) => {
              const target = profileMap[req.receiver_id];
              return (
                <div
                  key={req.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-border-subtle bg-space/70 p-4"
                >
                  <div>
                    <p className="text-sm font-medium text-ice">
                      {target?.display_name || "VYBORA User"}
                    </p>
                    <p className="font-mono text-xs text-soft">
                      {target?.username ? `@${target.username}` : req.receiver_id.slice(0, 8)}
                    </p>
                  </div>
                  <form action={respondFriendRequestAction}>
                    <input type="hidden" name="requestId" value={req.id} />
                    <input type="hidden" name="decision" value="cancel" />
                    <button
                      type="submit"
                      className="rounded-lg border border-border-strong bg-obsidian px-3 py-1.5 text-xs text-soft hover:text-ice"
                    >
                      Cancel
                    </button>
                  </form>
                </div>
              );
            })}
          </div>
        </section>
      ) : null}

      {/* Blocked users */}
      {blockedIds.length > 0 ? (
        <section className="space-y-3">
          <h2 className="font-mono text-xs uppercase tracking-widest text-danger">
            Blocked Users ({blockedIds.length})
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {blockedIds.map((bid) => {
              const blocked = profileMap[bid];
              return (
                <div
                  key={bid}
                  className="flex items-center justify-between gap-3 rounded-xl border border-danger/30 bg-danger/5 p-4"
                >
                  <div>
                    <p className="text-sm font-medium text-ice">
                      {blocked?.display_name || "Blocked User"}
                    </p>
                    <p className="font-mono text-xs text-soft">
                      {blocked?.username ? `@${blocked.username}` : bid.slice(0, 8)}
                    </p>
                  </div>
                  <form action={unblockUserAction}>
                    <input type="hidden" name="targetId" value={bid} />
                    <button
                      type="submit"
                      className="rounded-lg border border-border-strong bg-obsidian px-3 py-1.5 text-xs text-ice hover:bg-surface-elevated"
                    >
                      Unblock
                    </button>
                  </form>
                </div>
              );
            })}
          </div>
        </section>
      ) : null}
    </div>
  );
}
