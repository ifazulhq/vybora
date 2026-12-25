import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Hash, LogOut, Tv, Volume2 } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import {
  joinCommunityAction,
  leaveCommunityAction,
  updateMemberRoleAction,
} from "@/features/communities/actions";
import { CreateChannelForm } from "@/components/communities/CommunityForms";
import {
  MessageThread,
  type SenderInfo,
} from "@/components/messaging/MessageThread";
import { VoiceVideoLounge } from "@/components/media/VoiceVideoLounge";
import { ReportButton } from "@/components/moderation/ReportModal";
import { StatusBadge } from "@/components/ui/StatePatterns";
import type { MessageReactionRow, MessageRow } from "@/types/database";

export const metadata: Metadata = {
  title: "Community",
  description: "Community channels, chat, and member roles.",
};

export default async function CommunityDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ channel?: string }>;
}) {
  const { slug } = await params;
  const { channel: requestedChannelName } = await searchParams;

  const supabase = await createClient();
  if (!supabase) return null;

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: community } = await supabase
    .from("communities")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();

  if (!community) notFound();

  const { data: myMembership } = await supabase
    .from("community_memberships")
    .select("role")
    .eq("community_id", community.id)
    .eq("user_id", user.id)
    .maybeSingle();

  // If not a member yet, show join prompt for public communities
  if (!myMembership) {
    return (
      <div className="space-y-6">
        <Link
          href="/communities"
          className="inline-flex items-center gap-1.5 font-mono text-xs text-soft hover:text-cyan"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to communities
        </Link>
        <div className="rounded-2xl border border-border-strong bg-space p-8 text-center">
          <StatusBadge tone="purple">{community.visibility}</StatusBadge>
          <h1 className="mt-3 font-display text-3xl font-bold text-ice">
            {community.name}
          </h1>
          <p className="mx-auto mt-2 max-w-md text-sm text-soft">
            {community.description || "Join this community to view channels and chat."}
          </p>
          {community.visibility === "public" ? (
            <form action={joinCommunityAction} className="mt-6">
              <input type="hidden" name="communityId" value={community.id} />
              <input type="hidden" name="slug" value={community.slug} />
              <button
                type="submit"
                className="rounded-lg border border-purple/60 bg-purple px-5 py-2.5 text-sm font-medium text-ice hover:bg-[#a063ff]"
              >
                Join community
              </button>
            </form>
          ) : (
            <p className="mt-4 font-mono text-xs text-soft">
              This community is invite-only.
            </p>
          )}
        </div>
      </div>
    );
  }

  const [{ data: channels }, { data: roster }] = await Promise.all([
    supabase
      .from("community_channels")
      .select("*")
      .eq("community_id", community.id)
      .order("position")
      .order("name"),
    supabase
      .from("community_memberships")
      .select("user_id, role")
      .eq("community_id", community.id),
  ]);

  const channelList = channels ?? [];
  const activeChannel =
    channelList.find((c) => c.name === requestedChannelName) ??
    channelList.find((c) => c.type === "text") ??
    channelList[0];

  const rosterIds = (roster ?? []).map((r) => r.user_id);
  const { data: rosterProfiles } =
    rosterIds.length > 0
      ? await supabase
          .from("profiles")
          .select("id, username, display_name")
          .in("id", rosterIds)
      : { data: [] };

  const senderMap: Record<string, SenderInfo> = Object.fromEntries(
    (rosterProfiles ?? []).map((p) => [p.id, p])
  );

  let initialMessages: MessageRow[] = [];
  let initialReactions: MessageReactionRow[] = [];
  let hasMoreInitial = false;

  if (activeChannel && activeChannel.type === "text") {
    const { data: msgRows } = await supabase
      .from("messages")
      .select("*")
      .eq("channel_id", activeChannel.id)
      .order("created_at", { ascending: false })
      .limit(30);

    initialMessages = (msgRows ?? []).reverse();
    hasMoreInitial = (msgRows ?? []).length === 30;

    const msgIds = initialMessages.map((m) => m.id);
    if (msgIds.length > 0) {
      const { data: reactionRows } = await supabase
        .from("message_reactions")
        .select("*")
        .in("message_id", msgIds);
      initialReactions = reactionRows ?? [];
    }
  }

  const isStaff = ["owner", "admin", "moderator"].includes(myMembership.role);
  const canManageRoles = ["owner", "admin"].includes(myMembership.role);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            href="/communities"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border-subtle bg-space text-soft hover:text-ice"
            aria-label="Back to communities"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-display text-2xl font-bold text-ice">
                {community.name}
              </h1>
              <StatusBadge tone="cyan">{myMembership.role}</StatusBadge>
            </div>
            <p className="text-xs text-soft">
              {community.description || `/${community.slug}`}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <ReportButton
            targetType="community"
            targetId={community.id}
            label="Report"
          />
          {myMembership.role !== "owner" ? (
            <form action={leaveCommunityAction}>
              <input type="hidden" name="communityId" value={community.id} />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-lg border border-border-subtle bg-obsidian px-3 py-1.5 text-xs text-soft hover:text-danger"
              >
                <LogOut className="h-3.5 w-3.5" />
                Leave
              </button>
            </form>
          ) : null}
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        {/* Channels column */}
        <aside className="lg:col-span-3 space-y-4">
          <div className="rounded-2xl border border-border-subtle bg-space p-3 space-y-1">
            <p className="px-2 pb-1 font-mono text-[10px] uppercase tracking-widest text-soft">
              Channels
            </p>
            {channelList.map((ch) => {
              const isActive = activeChannel?.id === ch.id;
              const Icon =
                ch.type === "voice" ? Volume2 : ch.type === "watch" ? Tv : Hash;
              return (
                <Link
                  key={ch.id}
                  href={`/communities/${community.slug}?channel=${ch.name}`}
                  className={`flex items-center gap-2 rounded-lg px-2.5 py-2 text-sm transition-colors ${
                    isActive
                      ? "bg-purple/20 text-ice border border-purple/40"
                      : "text-soft hover:bg-ice/5 hover:text-ice border border-transparent"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="truncate">{ch.name}</span>
                </Link>
              );
            })}
          </div>

          {isStaff ? (
            <CreateChannelForm communityId={community.id} slug={community.slug} />
          ) : null}

          {/* Members & role management */}
          <div className="rounded-2xl border border-border-subtle bg-space p-3 space-y-2">
            <p className="px-1 font-mono text-[10px] uppercase tracking-widest text-soft">
              Members ({(roster ?? []).length})
            </p>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {(roster ?? []).map((member) => {
                const prof = senderMap[member.user_id];
                return (
                  <div
                    key={member.user_id}
                    className="flex items-center justify-between gap-2 rounded-lg bg-void/50 px-2.5 py-2 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium text-ice">
                        {prof?.display_name || "Member"}
                      </p>
                      <p className="truncate font-mono text-[10px] text-soft">
                        {member.role}
                      </p>
                    </div>
                    {canManageRoles &&
                    member.role !== "owner" &&
                    member.user_id !== user.id ? (
                      <form action={updateMemberRoleAction}>
                        <input type="hidden" name="communityId" value={community.id} />
                        <input type="hidden" name="userId" value={member.user_id} />
                        <input type="hidden" name="slug" value={community.slug} />
                        <select
                          name="role"
                          defaultValue={member.role}
                          onChange={(e) => e.currentTarget.form?.requestSubmit()}
                          className="rounded border border-border-subtle bg-space px-1.5 py-0.5 font-mono text-[10px] text-ice"
                        >
                          <option value="member">member</option>
                          <option value="moderator">mod</option>
                          <option value="admin">admin</option>
                        </select>
                      </form>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </div>
        </aside>

        {/* Active channel view */}
        <section className="lg:col-span-9 flex flex-col">
          {activeChannel?.type === "text" ? (
            <MessageThread
              currentUserId={user.id}
              channelId={activeChannel.id}
              initialMessages={initialMessages}
              initialReactions={initialReactions}
              senderMap={senderMap}
              hasMoreInitial={hasMoreInitial}
              placeholder={`Message #${activeChannel.name}…`}
            />
          ) : activeChannel?.type === "voice" ? (
            <VoiceVideoLounge
              channelId={activeChannel.id}
              title={`#${activeChannel.name}`}
            />
          ) : (
            <div className="flex min-h-[360px] flex-col items-center justify-center rounded-2xl border border-dashed border-border-strong bg-space p-8 text-center">
              <StatusBadge tone="purple">Watch Lounge</StatusBadge>
              <h2 className="mt-4 font-display text-xl font-semibold text-ice">
                #{activeChannel?.name ?? "watch-lounge"}
              </h2>
              <p className="mt-2 max-w-md text-sm text-soft">
                Create or join a synchronized YouTube or screen-share room from
                the Watch Rooms page.
              </p>
              <Link
                href="/rooms"
                className="mt-5 rounded-lg border border-purple/60 bg-purple px-4 py-2 text-xs font-medium text-ice hover:bg-[#a063ff]"
              >
                Open Watch Rooms
              </Link>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
