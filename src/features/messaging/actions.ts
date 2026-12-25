"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { checkRateLimit } from "@/lib/rate-limit";
import type { ActionState } from "@/features/auth/actions";
import {
  ALLOWED_EMOJIS,
  editMessageSchema,
  sendMessageSchema,
  startConversationSchema,
} from "./schemas";

export async function startConversationAction(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const parsed = startConversationSchema.safeParse({
    usernames: formData.get("usernames"),
    title: formData.get("title") ?? "",
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.issues[0]?.message ?? "Enter at least one username.",
    };
  }

  const supabase = await createClient();
  if (!supabase) return { status: "error", message: "Supabase not configured." };

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { status: "error", message: "Sign in first." };

  const rawHandles = Array.from(
    new Set(
      parsed.data.usernames
        .split(",")
        .map((s) => s.trim().replace(/^@/, "").toLowerCase())
        .filter(Boolean)
    )
  ).slice(0, 10);

  if (rawHandles.length === 0) {
    return { status: "error", message: "Enter at least one valid username." };
  }

  const { data: targets } = await supabase
    .from("profiles")
    .select("id, username")
    .in("username", rawHandles);

  const validTargets = (targets ?? []).filter((t) => t.id !== user.id);
  if (validTargets.length === 0) {
    return { status: "error", message: "No matching users found." };
  }

  // Enforce block checks for every target participant
  for (const target of validTargets) {
    const { data: blocked } = await supabase.rpc("is_blocked", {
      u1: user.id,
      u2: target.id,
    });
    if (blocked) {
      return {
        status: "error",
        message: "Cannot start a conversation with a blocked user.",
      };
    }
  }

  const kind = validTargets.length === 1 ? "dm" : "group";
  const { data: conv, error } = await supabase
    .from("conversations")
    .insert({
      kind,
      title: kind === "group" ? parsed.data.title || "Group Chat" : "",
      created_by: user.id,
    })
    .select("id")
    .single();

  if (error || !conv) {
    return { status: "error", message: error?.message ?? "Could not create chat." };
  }

  const participantRows = [
    { conversation_id: conv.id, user_id: user.id },
    ...validTargets.map((t) => ({ conversation_id: conv.id, user_id: t.id })),
  ];

  await supabase.from("conversation_participants").insert(participantRows);

  revalidatePath("/messages");
  redirect(`/messages/${conv.id}`);
}

export async function sendMessageAction(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const channelIdRaw = formData.get("channelId");
  const conversationIdRaw = formData.get("conversationId");
  const replyToRaw = formData.get("replyToId");

  const parsed = sendMessageSchema.safeParse({
    channelId: channelIdRaw ? String(channelIdRaw) : undefined,
    conversationId: conversationIdRaw ? String(conversationIdRaw) : undefined,
    body: formData.get("body"),
    replyToId: replyToRaw ? String(replyToRaw) : undefined,
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.issues[0]?.message ?? "Invalid message.",
    };
  }

  const supabase = await createClient();
  if (!supabase) return { status: "error", message: "Supabase not configured." };

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { status: "error", message: "Sign in to send messages." };

  const rl = checkRateLimit(`msg:${user.id}`, 20, 15_000);
  if (!rl.allowed) {
    return {
      status: "error",
      message: `Slow down! You can send again in ${rl.retryAfterSeconds}s.`,
    };
  }

  // Enforce blocks in direct messages
  if (parsed.data.conversationId) {
    const { data: others } = await supabase
      .from("conversation_participants")
      .select("user_id")
      .eq("conversation_id", parsed.data.conversationId)
      .neq("user_id", user.id);

    if (others && others.length === 1 && others[0]) {
      const { data: blocked } = await supabase.rpc("is_blocked", {
        u1: user.id,
        u2: others[0].user_id,
      });
      if (blocked) {
        return {
          status: "error",
          message: "You cannot message this user due to block settings.",
        };
      }
    }
  }

  const { error } = await supabase.from("messages").insert({
    channel_id: parsed.data.channelId ?? null,
    conversation_id: parsed.data.conversationId ?? null,
    sender_id: user.id,
    body: parsed.data.body,
    reply_to_id: parsed.data.replyToId ?? null,
  });

  if (error) {
    return { status: "error", message: error.message };
  }

  // Notify other DM/group participants (lightweight)
  if (parsed.data.conversationId) {
    const { data: others } = await supabase
      .from("conversation_participants")
      .select("user_id")
      .eq("conversation_id", parsed.data.conversationId)
      .neq("user_id", user.id);

    if (others && others.length > 0) {
      await supabase.from("notifications").insert(
        others.map((o) => ({
          user_id: o.user_id,
          type: "message" as const,
          title: "New message",
          body: parsed.data.body.slice(0, 100),
          href: `/messages/${parsed.data.conversationId}`,
        }))
      );
    }
  }

  return { status: "success" };
}

export async function editMessageAction(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const parsed = editMessageSchema.safeParse({
    messageId: formData.get("messageId"),
    body: formData.get("body"),
  });
  if (!parsed.success) {
    return { status: "error", message: parsed.error.issues[0]?.message ?? "Invalid edit." };
  }

  const supabase = await createClient();
  if (!supabase) return { status: "error", message: "Supabase not configured." };

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { status: "error", message: "Sign in first." };

  const { error } = await supabase
    .from("messages")
    .update({ body: parsed.data.body, edited_at: new Date().toISOString() })
    .eq("id", parsed.data.messageId)
    .eq("sender_id", user.id);

  if (error) return { status: "error", message: error.message };
  return { status: "success" };
}

export async function deleteMessageAction(messageId: string): Promise<void> {
  const supabase = await createClient();
  if (!supabase) return;

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  await supabase
    .from("messages")
    .update({ deleted_at: new Date().toISOString(), body: "[message deleted]" })
    .eq("id", messageId)
    .eq("sender_id", user.id);
}

export async function toggleReactionAction(
  messageId: string,
  emoji: string
): Promise<void> {
  if (!ALLOWED_EMOJIS.includes(emoji as (typeof ALLOWED_EMOJIS)[number])) return;

  const supabase = await createClient();
  if (!supabase) return;

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  const { data: existing } = await supabase
    .from("message_reactions")
    .select("message_id")
    .eq("message_id", messageId)
    .eq("user_id", user.id)
    .eq("emoji", emoji)
    .maybeSingle();

  if (existing) {
    await supabase
      .from("message_reactions")
      .delete()
      .eq("message_id", messageId)
      .eq("user_id", user.id)
      .eq("emoji", emoji);
  } else {
    await supabase.from("message_reactions").insert({
      message_id: messageId,
      user_id: user.id,
      emoji,
    });
  }
}
