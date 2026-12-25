import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, MessageSquare, Users } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { StartConversationForm } from "@/components/messaging/StartConversationForm";
import { EmptyState, StatusBadge } from "@/components/ui/StatePatterns";

export const metadata: Metadata = {
  title: "Messages",
  description: "Direct messages and group conversations on VYBORA.",
};

export default async function MessagesPage() {
  const supabase = await createClient();
  if (!supabase) return null;

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: myParts } = await supabase
    .from("conversation_participants")
    .select("conversation_id")
    .eq("user_id", user.id);

  const convIds = (myParts ?? []).map((p) => p.conversation_id);

  const { data: conversations } =
    convIds.length > 0
      ? await supabase
          .from("conversations")
          .select("*")
          .in("id", convIds)
          .order("updated_at", { ascending: false })
      : { data: [] };

  const { data: allParts } =
    convIds.length > 0
      ? await supabase
          .from("conversation_participants")
          .select("conversation_id, user_id")
          .in("conversation_id", convIds)
      : { data: [] };

  const otherUserIds = Array.from(
    new Set((allParts ?? []).map((p) => p.user_id).filter((id) => id !== user.id))
  );

  const { data: profiles } =
    otherUserIds.length > 0
      ? await supabase
          .from("profiles")
          .select("id, username, display_name")
          .in("id", otherUserIds)
      : { data: [] };

  const profileMap = Object.fromEntries((profiles ?? []).map((p) => [p.id, p]));

  return (
    <div className="space-y-8">
      <div>
        <StatusBadge tone="cyan">Messaging</StatusBadge>
        <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-ice">
          Direct &amp; Group Messages
        </h1>
        <p className="mt-1.5 text-sm text-soft">
          Persistent realtime conversations with block enforcement and reactions.
        </p>
      </div>

      <StartConversationForm />

      <section className="space-y-3">
        <h2 className="font-mono text-xs uppercase tracking-widest text-soft">
          Conversations ({(conversations ?? []).length})
        </h2>

        {(conversations ?? []).length === 0 ? (
          <EmptyState
            title="No conversations yet"
            description="Enter a username above to start a direct message or group chat."
          />
        ) : (
          <div className="grid gap-3">
            {(conversations ?? []).map((conv) => {
              const memberIds = (allParts ?? [])
                .filter((p) => p.conversation_id === conv.id && p.user_id !== user.id)
                .map((p) => p.user_id);
              const label =
                conv.kind === "group" && conv.title
                  ? conv.title
                  : memberIds
                      .map((id) => profileMap[id]?.display_name || profileMap[id]?.username || "User")
                      .join(", ") || "Conversation";

              return (
                <Link
                  key={conv.id}
                  href={`/messages/${conv.id}`}
                  className="flex items-center justify-between gap-3 rounded-xl border border-border-subtle bg-space p-4 transition-colors hover:border-cyan/45"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-border-strong bg-obsidian text-cyan">
                      {conv.kind === "group" ? (
                        <Users className="h-4 w-4" />
                      ) : (
                        <MessageSquare className="h-4 w-4" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-ice">
                        {label}
                      </p>
                      <p className="font-mono text-[11px] text-soft">
                        {conv.kind === "group"
                          ? `Group · ${memberIds.length + 1} members`
                          : "Direct message"}
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-cyan" />
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
