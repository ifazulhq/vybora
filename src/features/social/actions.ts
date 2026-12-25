"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { checkRateLimit } from "@/lib/rate-limit";
import type { ActionState } from "@/features/auth/actions";
import { canonicalPair, usernameTargetSchema, uuidTargetSchema } from "./schemas";

export async function sendFriendRequestAction(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const parsed = usernameTargetSchema.safeParse({
    username: formData.get("username"),
  });
  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.issues[0]?.message ?? "Invalid username.",
    };
  }

  const supabase = await createClient();
  if (!supabase) return { status: "error", message: "Supabase not configured." };

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { status: "error", message: "Sign in to send friend requests." };

  const rl = checkRateLimit(`friend_req:${user.id}`, 10, 60_000);
  if (!rl.allowed) {
    return {
      status: "error",
      message: `Too many requests. Wait ${rl.retryAfterSeconds}s and try again.`,
    };
  }

  const { data: target } = await supabase
    .from("profiles")
    .select("id, username, display_name")
    .eq("username", parsed.data.username)
    .maybeSingle();

  if (!target) {
    return { status: "error", message: `No user found with @${parsed.data.username}.` };
  }
  if (target.id === user.id) {
    return { status: "error", message: "You cannot send a friend request to yourself." };
  }

  const { data: blocked } = await supabase.rpc("is_blocked", {
    u1: user.id,
    u2: target.id,
  });
  if (blocked) {
    return { status: "error", message: "Unable to send a friend request to this user." };
  }

  const [a, b] = canonicalPair(user.id, target.id);
  const { data: existingFriendship } = await supabase
    .from("friendships")
    .select("user_a_id")
    .eq("user_a_id", a)
    .eq("user_b_id", b)
    .maybeSingle();

  if (existingFriendship) {
    return { status: "error", message: `You are already friends with @${parsed.data.username}.` };
  }

  const { error } = await supabase.from("friend_requests").insert({
    sender_id: user.id,
    receiver_id: target.id,
    status: "pending",
  });

  if (error) {
    if (error.code === "23505") {
      return { status: "error", message: "A pending friend request already exists." };
    }
    return { status: "error", message: error.message };
  }

  await supabase.from("notifications").insert({
    user_id: target.id,
    type: "friend_request",
    title: "New friend request",
    body: "Someone sent you a friend request on VYBORA.",
    href: "/friends",
  });

  revalidatePath("/friends");
  revalidatePath("/notifications");
  return { status: "success", message: `Friend request sent to @${parsed.data.username}.` };
}

export async function respondFriendRequestAction(formData: FormData): Promise<void> {
  const requestId = String(formData.get("requestId") ?? "");
  const decision = String(formData.get("decision") ?? "");
  if (!uuidTargetSchema.safeParse({ targetId: requestId }).success) return;
  if (!["accept", "decline", "cancel"].includes(decision)) return;

  const supabase = await createClient();
  if (!supabase) return;

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  const { data: req } = await supabase
    .from("friend_requests")
    .select("id, sender_id, receiver_id, status")
    .eq("id", requestId)
    .maybeSingle();

  if (!req || req.status !== "pending") return;

  if (decision === "cancel" && req.sender_id === user.id) {
    await supabase
      .from("friend_requests")
      .update({ status: "cancelled" })
      .eq("id", req.id);
  } else if (decision === "decline" && req.receiver_id === user.id) {
    await supabase
      .from("friend_requests")
      .update({ status: "declined" })
      .eq("id", req.id);
  } else if (decision === "accept" && req.receiver_id === user.id) {
    const { data: blocked } = await supabase.rpc("is_blocked", {
      u1: req.sender_id,
      u2: req.receiver_id,
    });
    if (blocked) return;

    const [a, b] = canonicalPair(req.sender_id, req.receiver_id);
    const { error: friendErr } = await supabase
      .from("friendships")
      .insert({ user_a_id: a, user_b_id: b });
    if (friendErr && friendErr.code !== "23505") return;

    await supabase
      .from("friend_requests")
      .update({ status: "accepted" })
      .eq("id", req.id);

    await supabase.from("notifications").insert({
      user_id: req.sender_id,
      type: "friend_accepted",
      title: "Friend request accepted",
      body: "Your friend request was accepted.",
      href: "/friends",
    });
  }

  revalidatePath("/friends");
  revalidatePath("/notifications");
}

export async function removeFriendAction(formData: FormData): Promise<void> {
  const friendId = String(formData.get("friendId") ?? "");
  if (!uuidTargetSchema.safeParse({ targetId: friendId }).success) return;

  const supabase = await createClient();
  if (!supabase) return;

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  const [a, b] = canonicalPair(user.id, friendId);
  await supabase
    .from("friendships")
    .delete()
    .eq("user_a_id", a)
    .eq("user_b_id", b);

  revalidatePath("/friends");
}

export async function blockUserAction(formData: FormData): Promise<void> {
  const targetId = String(formData.get("targetId") ?? "");
  if (!uuidTargetSchema.safeParse({ targetId }).success) return;

  const supabase = await createClient();
  if (!supabase) return;

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user || user.id === targetId) return;

  await supabase.from("blocks").insert({
    blocker_id: user.id,
    blocked_id: targetId,
  });

  // Clean up any existing friendship and pending requests in both directions
  const [a, b] = canonicalPair(user.id, targetId);
  await supabase
    .from("friendships")
    .delete()
    .eq("user_a_id", a)
    .eq("user_b_id", b);

  await supabase
    .from("friend_requests")
    .update({ status: "cancelled" })
    .eq("status", "pending")
    .or(
      `and(sender_id.eq.${user.id},receiver_id.eq.${targetId}),and(sender_id.eq.${targetId},receiver_id.eq.${user.id})`
    );

  revalidatePath("/friends");
  revalidatePath("/messages");
}

export async function unblockUserAction(formData: FormData): Promise<void> {
  const targetId = String(formData.get("targetId") ?? "");
  if (!uuidTargetSchema.safeParse({ targetId }).success) return;

  const supabase = await createClient();
  if (!supabase) return;

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  await supabase
    .from("blocks")
    .delete()
    .eq("blocker_id", user.id)
    .eq("blocked_id", targetId);

  revalidatePath("/friends");
}
