import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import {
  MessageThread,
  type SenderInfo,
} from "@/components/messaging/MessageThread";
import { StatusBadge } from "@/components/ui/StatePatterns";
import type { MessageReactionRow, MessageRow } from "@/types/database";

export const metadata: Metadata = {
  title: "Conversation",
  description: "Persistent VYBORA message thread.",
};

export default async function ConversationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  if (!supabase) return null;

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: conversation } = await supabase
    .from("conversations")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (!conversation) notFound();

  const { data: participants } = await supabase
    .from("conversation_participants")
    .select("user_id")
    .eq("conversation_id", conversation.id);

  const participantIds = (participants ?? []).map((p) => p.user_id);
  if (!participantIds.includes(user.id)) notFound();

  const [{ data: profiles }, { data: msgRows }] = await Promise.all([
    supabase
      .from("profiles")
      .select("id, username, display_name")
      .in("id", participantIds),
    supabase
      .from("messages")
      .select("*")
      .eq("conversation_id", conversation.id)
      .order("created_at", { ascending: false })
      .limit(30),
  ]);

  const senderMap: Record<string, SenderInfo> = Object.fromEntries(
    (profiles ?? []).map((p) => [p.id, p])
  );

  const initialMessages: MessageRow[] = (msgRows ?? []).reverse();
  const hasMoreInitial = (msgRows ?? []).length === 30;
  const msgIds = initialMessages.map((m) => m.id);

  let initialReactions: MessageReactionRow[] = [];
  if (msgIds.length > 0) {
    const { data: rData } = await supabase
      .from("message_reactions")
      .select("*")
      .in("message_id", msgIds);
    initialReactions = rData ?? [];
  }

  const title =
    conversation.kind === "group" && conversation.title
      ? conversation.title
      : participantIds
          .filter((pid) => pid !== user.id)
          .map((pid) => senderMap[pid]?.display_name || senderMap[pid]?.username || "User")
          .join(", ") || "Direct message";

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <Link
          href="/messages"
          aria-label="Back to messages"
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border-subtle bg-space text-soft hover:text-ice"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-display text-2xl font-bold text-ice">{title}</h1>
            <StatusBadge tone="cyan">{conversation.kind}</StatusBadge>
          </div>
          <p className="font-mono text-xs text-soft">
            {participantIds.length} participants
          </p>
        </div>
      </div>

      <MessageThread
        currentUserId={user.id}
        conversationId={conversation.id}
        initialMessages={initialMessages}
        initialReactions={initialReactions}
        senderMap={senderMap}
        hasMoreInitial={hasMoreInitial}
        placeholder={`Message ${title}…`}
      />
    </div>
  );
}
