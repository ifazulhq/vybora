"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  Loader2,
  Pencil,
  Reply,
  Send,
  Trash2,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { ActionState } from "@/features/auth/actions";
import {
  deleteMessageAction,
  editMessageAction,
  sendMessageAction,
  toggleReactionAction,
} from "@/features/messaging/actions";
import { ALLOWED_EMOJIS } from "@/features/messaging/schemas";
import { ReportButton } from "@/components/moderation/ReportModal";
import { EmptyState } from "@/components/ui/StatePatterns";
import type { MessageReactionRow, MessageRow } from "@/types/database";

export type SenderInfo = {
  id: string;
  username: string | null;
  display_name: string;
};

interface MessageThreadProps {
  currentUserId: string;
  channelId?: string;
  conversationId?: string;
  initialMessages: MessageRow[];
  initialReactions: MessageReactionRow[];
  senderMap: Record<string, SenderInfo>;
  placeholder: string;
  hasMoreInitial: boolean;
}

const INITIAL_STATE: ActionState = { status: "idle" };

export function MessageThread({
  currentUserId,
  channelId,
  conversationId,
  initialMessages,
  initialReactions,
  senderMap: initialSenderMap,
  placeholder,
  hasMoreInitial,
}: MessageThreadProps) {
  const [messages, setMessages] = useState<MessageRow[]>(initialMessages);
  const [reactions, setReactions] = useState<MessageReactionRow[]>(initialReactions);
  const [senderMap, setSenderMap] = useState<Record<string, SenderInfo>>(initialSenderMap);
  const [hasMore, setHasMore] = useState(hasMoreInitial);
  const [loadingOlder, setLoadingOlder] = useState(false);

  const [replyTo, setReplyTo] = useState<MessageRow | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);

  const formRef = useRef<HTMLFormElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  const [sendState, sendAction, sending] = useActionState(
    async (prev: ActionState, formData: FormData) => {
      const result = await sendMessageAction(prev, formData);
      if (result.status === "success") {
        formRef.current?.reset();
        setReplyTo(null);
      }
      return result;
    },
    INITIAL_STATE
  );

  const [editState, editAction, editing] = useActionState(
    async (prev: ActionState, formData: FormData) => {
      const result = await editMessageAction(prev, formData);
      if (result.status === "success") {
        setEditingId(null);
      }
      return result;
    },
    INITIAL_STATE
  );

  // Subscribe to realtime inserts/updates on this channel or conversation
  useEffect(() => {
    const scopeKey = channelId ? "channel_id" : "conversation_id";
    const scopeVal = channelId ?? conversationId;
    if (!scopeVal) return;

    let supabase: ReturnType<typeof createClient>;
    try {
      supabase = createClient();
    } catch {
      return;
    }

    const channel = supabase
      .channel(`messages:${scopeKey}:${scopeVal}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "messages",
          filter: `${scopeKey}=eq.${scopeVal}`,
        },
        async (payload) => {
          if (payload.eventType === "INSERT") {
            const incoming = payload.new as MessageRow;
            setMessages((prev) =>
              prev.some((m) => m.id === incoming.id) ? prev : [...prev, incoming]
            );
            if (!senderMap[incoming.sender_id]) {
              const { data: prof } = await supabase
                .from("profiles")
                .select("id, username, display_name")
                .eq("id", incoming.sender_id)
                .maybeSingle();
              if (prof) {
                setSenderMap((prev) => ({ ...prev, [prof.id]: prof }));
              }
            }
          } else if (payload.eventType === "UPDATE") {
            const updated = payload.new as MessageRow;
            setMessages((prev) =>
              prev.map((m) => (m.id === updated.id ? updated : m))
            );
          }
        }
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [channelId, conversationId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  const loadOlder = async () => {
    if (loadingOlder || messages.length === 0) return;
    const oldest = messages[0];
    if (!oldest) return;

    setLoadingOlder(true);
    try {
      const supabase = createClient();
      let query = supabase
        .from("messages")
        .select("*")
        .lt("created_at", oldest.created_at)
        .order("created_at", { ascending: false })
        .limit(30);

      query = channelId
        ? query.eq("channel_id", channelId)
        : query.eq("conversation_id", conversationId ?? "");

      const { data } = await query;
      const olderRows = (data ?? []).reverse();
      setHasMore(olderRows.length === 30);
      if (olderRows.length > 0) {
        setMessages((prev) => [...olderRows, ...prev]);
      }
    } finally {
      setLoadingOlder(false);
    }
  };

  const handleToggleReaction = async (messageId: string, emoji: string) => {
    const exists = reactions.some(
      (r) => r.message_id === messageId && r.user_id === currentUserId && r.emoji === emoji
    );
    // Optimistic update
    setReactions((prev) =>
      exists
        ? prev.filter(
            (r) =>
              !(
                r.message_id === messageId &&
                r.user_id === currentUserId &&
                r.emoji === emoji
              )
          )
        : [
            ...prev,
            {
              message_id: messageId,
              user_id: currentUserId,
              emoji,
              created_at: new Date().toISOString(),
            },
          ]
    );
    await toggleReactionAction(messageId, emoji);
  };

  const handleDelete = async (messageId: string) => {
    await deleteMessageAction(messageId);
    setMessages((prev) =>
      prev.map((m) =>
        m.id === messageId
          ? { ...m, deleted_at: new Date().toISOString(), body: "[message deleted]" }
          : m
      )
    );
  };

  return (
    <div className="flex flex-1 flex-col rounded-2xl border border-border-subtle bg-space overflow-hidden min-h-[520px]">
      {/* Message stream */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {hasMore ? (
          <div className="flex justify-center">
            <button
              type="button"
              onClick={() => void loadOlder()}
              disabled={loadingOlder}
              className="rounded-lg border border-border-strong bg-obsidian px-3 py-1.5 font-mono text-xs text-soft hover:text-ice disabled:opacity-50"
            >
              {loadingOlder ? "Loading…" : "Load earlier messages"}
            </button>
          </div>
        ) : null}

        {messages.length === 0 ? (
          <EmptyState
            title="No messages yet"
            description="Send the first message to kick off this conversation."
          />
        ) : (
          messages.map((msg) => {
            const sender = senderMap[msg.sender_id];
            const isOwn = msg.sender_id === currentUserId;
            const isDeleted = Boolean(msg.deleted_at);
            const replied = msg.reply_to_id
              ? messages.find((m) => m.id === msg.reply_to_id)
              : undefined;

            const groupedReactions = ALLOWED_EMOJIS.map((emoji) => {
              const list = reactions.filter(
                (r) => r.message_id === msg.id && r.emoji === emoji
              );
              const mine = list.some((r) => r.user_id === currentUserId);
              return { emoji, count: list.length, mine };
            }).filter((g) => g.count > 0);

            return (
              <div
                key={msg.id}
                className="group rounded-xl p-2.5 transition-colors hover:bg-void/45"
              >
                {replied ? (
                  <p className="mb-1 ml-11 truncate border-l-2 border-purple/50 pl-2 font-mono text-[11px] text-soft">
                    Replying to: {replied.body}
                  </p>
                ) : null}

                <div className="flex items-start gap-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-purple/40 bg-purple/20 font-display text-xs font-bold text-ice">
                    {(sender?.display_name || sender?.username || "?")
                      .slice(0, 1)
                      .toUpperCase()}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline gap-2">
                      <span className="text-sm font-semibold text-ice">
                        {sender?.display_name || sender?.username || "User"}
                      </span>
                      {sender?.username ? (
                        <span className="font-mono text-[11px] text-soft">
                          @{sender.username}
                        </span>
                      ) : null}
                      <time className="font-mono text-[10px] text-soft/75">
                        {new Date(msg.created_at).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </time>
                      {msg.edited_at && !isDeleted ? (
                        <span className="font-mono text-[10px] text-soft/65">
                          (edited)
                        </span>
                      ) : null}
                    </div>

                    {editingId === msg.id ? (
                      <form action={editAction} className="mt-2 space-y-2">
                        <input type="hidden" name="messageId" value={msg.id} />
                        <input
                          name="body"
                          defaultValue={msg.body}
                          className="w-full rounded-lg border border-cyan/50 bg-void px-3 py-1.5 text-sm text-ice focus:outline-none"
                        />
                        {editState.status === "error" && editState.message ? (
                          <p className="text-xs text-danger">{editState.message}</p>
                        ) : null}
                        <div className="flex gap-2">
                          <button
                            type="submit"
                            disabled={editing}
                            className="rounded-md bg-cyan/20 px-2.5 py-1 text-xs font-medium text-cyan"
                          >
                            Save
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingId(null)}
                            className="rounded-md bg-obsidian px-2.5 py-1 text-xs text-soft hover:text-ice"
                          >
                            Cancel
                          </button>
                        </div>
                      </form>
                    ) : (
                      <p
                        className={`mt-1 break-words text-sm leading-relaxed ${
                          isDeleted ? "italic text-soft/70" : "text-[#e7e4f8]"
                        }`}
                      >
                        {msg.body}
                      </p>
                    )}

                    {/* Reactions */}
                    {!isDeleted ? (
                      <div className="mt-2 flex flex-wrap items-center gap-1.5">
                        {groupedReactions.map((g) => (
                          <button
                            key={g.emoji}
                            type="button"
                            onClick={() => void handleToggleReaction(msg.id, g.emoji)}
                            className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs transition-colors ${
                              g.mine
                                ? "border-cyan/50 bg-cyan/15 text-cyan"
                                : "border-border-subtle bg-obsidian text-soft hover:text-ice"
                            }`}
                          >
                            <span>{g.emoji}</span>
                            <span className="font-mono text-[10px]">{g.count}</span>
                          </button>
                        ))}
                      </div>
                    ) : null}
                  </div>

                  {/* Quick hover actions */}
                  {!isDeleted ? (
                    <div className="flex shrink-0 items-center gap-0.5 opacity-80 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                      {ALLOWED_EMOJIS.slice(0, 2).map((emoji) => (
                        <button
                          key={emoji}
                          type="button"
                          onClick={() => void handleToggleReaction(msg.id, emoji)}
                          title={`React ${emoji}`}
                          className="inline-flex h-7 w-7 items-center justify-center rounded-md text-xs hover:bg-ice/10"
                        >
                          {emoji}
                        </button>
                      ))}
                      <button
                        type="button"
                        onClick={() => setReplyTo(msg)}
                        title="Reply"
                        aria-label="Reply"
                        className="inline-flex h-7 w-7 items-center justify-center rounded-md text-soft hover:bg-ice/10 hover:text-ice"
                      >
                        <Reply className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      {isOwn ? (
                        <>
                          <button
                            type="button"
                            onClick={() => setEditingId(msg.id)}
                            title="Edit message"
                            aria-label="Edit message"
                            className="inline-flex h-7 w-7 items-center justify-center rounded-md text-soft hover:bg-ice/10 hover:text-ice"
                          >
                            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleDelete(msg.id)}
                            title="Delete message"
                            aria-label="Delete message"
                            className="inline-flex h-7 w-7 items-center justify-center rounded-md text-soft hover:bg-danger/15 hover:text-danger"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </>
                      ) : (
                        <ReportButton
                          targetType="message"
                          targetId={msg.id}
                          label="Report message"
                          compact
                        />
                      )}
                    </div>
                  ) : null}
                </div>
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>

      {/* Composer */}
      <div className="border-t border-border-subtle bg-void/70 p-3">
        {sendState.status === "error" && sendState.message ? (
          <div
            role="alert"
            className="mb-2 flex items-center gap-2 rounded-lg border border-danger/40 bg-danger/10 px-3 py-2 text-xs text-ice"
          >
            <AlertCircle className="h-3.5 w-3.5 shrink-0 text-danger" aria-hidden="true" />
            {sendState.message}
          </div>
        ) : null}

        {replyTo ? (
          <div className="mb-2 flex items-center justify-between rounded-lg border border-purple/35 bg-purple/10 px-3 py-1.5 text-xs text-ice">
            <span className="truncate">
              Replying to: <span className="text-soft">{replyTo.body}</span>
            </span>
            <button
              type="button"
              onClick={() => setReplyTo(null)}
              className="ml-2 font-mono text-[11px] text-cyan hover:underline"
            >
              Cancel
            </button>
          </div>
        ) : null}

        <form ref={formRef} action={sendAction} className="flex items-center gap-2">
          {channelId ? <input type="hidden" name="channelId" value={channelId} /> : null}
          {conversationId ? (
            <input type="hidden" name="conversationId" value={conversationId} />
          ) : null}
          {replyTo ? <input type="hidden" name="replyToId" value={replyTo.id} /> : null}

          <input
            name="body"
            type="text"
            maxLength={2000}
            required
            placeholder={placeholder}
            className="flex-1 rounded-xl border border-border-subtle bg-space px-4 py-2.5 text-sm text-ice placeholder:text-soft/60 focus:border-cyan focus:outline-none"
          />
          <button
            type="submit"
            disabled={sending}
            aria-label="Send message"
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-purple/60 bg-purple px-4 text-sm font-medium text-ice transition-colors hover:bg-[#a063ff] disabled:opacity-50"
          >
            {sending ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Send className="h-4 w-4" aria-hidden="true" />
            )}
            <span className="hidden sm:inline">Send</span>
          </button>
        </form>
      </div>
    </div>
  );
}
