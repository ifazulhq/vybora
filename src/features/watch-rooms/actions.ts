"use server";

import crypto from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { checkRateLimit } from "@/lib/rate-limit";
import type { ActionState } from "@/features/auth/actions";
import {
  createRoomSchema,
  extractYouTubeVideoId,
  playbackCommandSchema,
  roomMessageSchema,
} from "./schemas";

function generateRoomCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = crypto.randomBytes(8);
  let code = "";
  for (let i = 0; i < 8; i++) {
    code += chars[(bytes[i] ?? 0) % chars.length];
  }
  return code;
}

export async function createWatchRoomAction(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const parsed = createRoomSchema.safeParse({
    title: formData.get("title"),
    description: formData.get("description") ?? "",
    category: formData.get("category") ?? "Watch Party",
    visibility: formData.get("visibility") ?? "private",
    capacity: formData.get("capacity") ?? 100,
    youtubeInput: formData.get("youtubeInput") ?? "",
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.issues[0]?.message ?? "Check your room settings.",
    };
  }

  let initialVideoId: string | null = null;
  if (parsed.data.youtubeInput) {
    initialVideoId = extractYouTubeVideoId(parsed.data.youtubeInput);
    if (!initialVideoId) {
      return {
        status: "error",
        message: "Enter a valid YouTube URL or 11-character video ID (or leave blank).",
      };
    }
  }

  const supabase = await createClient();
  if (!supabase) return { status: "error", message: "Supabase not configured." };

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { status: "error", message: "Sign in to create a watch room." };

  const rl = checkRateLimit(`create_room:${user.id}`, 8, 60_000);
  if (!rl.allowed) {
    return {
      status: "error",
      message: `Too many rooms created. Wait ${rl.retryAfterSeconds}s.`,
    };
  }

  const code = generateRoomCode();
  const { data: room, error } = await supabase
    .from("watch_rooms")
    .insert({
      code,
      title: parsed.data.title,
      description: parsed.data.description,
      category: parsed.data.category,
      visibility: parsed.data.visibility,
      capacity: parsed.data.capacity,
      host_id: user.id,
    })
    .select("id")
    .single();

  if (error || !room) {
    return { status: "error", message: error?.message ?? "Could not create room." };
  }

  await supabase.from("room_participants").insert({
    room_id: room.id,
    user_id: user.id,
    role: "host",
  });

  await supabase.from("room_playback_state").insert({
    room_id: room.id,
    provider: "youtube",
    youtube_video_id: initialVideoId,
    status: initialVideoId ? "paused" : "idle",
    position_seconds: 0,
    playback_rate: 1,
    version: 1,
    updated_by: user.id,
  });

  revalidatePath("/rooms");
  redirect(`/rooms/${room.id}`);
}

export async function updatePlaybackAction(payload: {
  roomId: string;
  status: "idle" | "playing" | "paused";
  positionSeconds: number;
  playbackRate?: number;
  youtubeVideoId?: string | null;
}): Promise<{ ok: boolean; error?: string; version?: number }> {
  const parsed = playbackCommandSchema.safeParse({
    roomId: payload.roomId,
    status: payload.status,
    positionSeconds: payload.positionSeconds,
    playbackRate: payload.playbackRate ?? 1,
    youtubeVideoId: payload.youtubeVideoId,
  });

  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid playback command." };
  }

  const supabase = await createClient();
  if (!supabase) return { ok: false, error: "Supabase not configured." };

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Unauthenticated." };

  const { data: allowed } = await supabase.rpc("has_room_role", {
    p_room_id: parsed.data.roomId,
    p_user_id: user.id,
    p_roles: ["host", "co_host"],
  });

  if (!allowed) {
    return { ok: false, error: "Only the host or co-host can control playback." };
  }

  const { data: current } = await supabase
    .from("room_playback_state")
    .select("version, youtube_video_id")
    .eq("room_id", parsed.data.roomId)
    .maybeSingle();

  const nextVersion = (current?.version ?? 0) + 1;
  const nextVideoId =
    parsed.data.youtubeVideoId !== undefined
      ? parsed.data.youtubeVideoId
      : (current?.youtube_video_id ?? null);

  const { error } = await supabase
    .from("room_playback_state")
    .update({
      youtube_video_id: nextVideoId,
      status: parsed.data.status,
      position_seconds: parsed.data.positionSeconds,
      playback_rate: parsed.data.playbackRate,
      version: nextVersion,
      updated_by: user.id,
      updated_at: new Date().toISOString(),
    })
    .eq("room_id", parsed.data.roomId);

  if (error) return { ok: false, error: error.message };
  return { ok: true, version: nextVersion };
}

export async function createRoomInviteAction(
  roomId: string
): Promise<{ ok: boolean; token?: string; error?: string }> {
  const supabase = await createClient();
  if (!supabase) return { ok: false, error: "Supabase not configured." };

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Unauthenticated." };

  const { data: allowed } = await supabase.rpc("has_room_role", {
    p_room_id: roomId,
    p_user_id: user.id,
    p_roles: ["host", "co_host"],
  });
  if (!allowed) return { ok: false, error: "Only host or co-host can create invites." };

  const token = crypto.randomBytes(12).toString("hex");
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

  const { error } = await supabase.from("room_invites").insert({
    room_id: roomId,
    token,
    created_by: user.id,
    max_uses: 50,
    expires_at: expiresAt,
  });

  if (error) return { ok: false, error: error.message };
  return { ok: true, token };
}

export async function toggleRoomLockAction(roomId: string, nextLocked: boolean): Promise<void> {
  const supabase = await createClient();
  if (!supabase) return;

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  await supabase
    .from("watch_rooms")
    .update({ is_locked: nextLocked })
    .eq("id", roomId);

  revalidatePath(`/rooms/${roomId}`);
}

export async function updateParticipantRoleAction(
  roomId: string,
  targetUserId: string,
  role: "co_host" | "viewer"
): Promise<void> {
  const supabase = await createClient();
  if (!supabase) return;

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  await supabase
    .from("room_participants")
    .update({ role })
    .eq("room_id", roomId)
    .eq("user_id", targetUserId)
    .neq("role", "host");

  revalidatePath(`/rooms/${roomId}`);
}

export async function kickParticipantAction(
  roomId: string,
  targetUserId: string
): Promise<void> {
  const supabase = await createClient();
  if (!supabase) return;

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  await supabase
    .from("room_participants")
    .delete()
    .eq("room_id", roomId)
    .eq("user_id", targetUserId)
    .neq("role", "host");

  revalidatePath(`/rooms/${roomId}`);
}

export async function leaveWatchRoomAction(roomId: string): Promise<void> {
  const supabase = await createClient();
  if (!supabase) return;

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  await supabase
    .from("room_participants")
    .delete()
    .eq("room_id", roomId)
    .eq("user_id", user.id);

  revalidatePath("/rooms");
  redirect("/rooms");
}

export async function endWatchRoomAction(roomId: string): Promise<void> {
  const supabase = await createClient();
  if (!supabase) return;

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  await supabase
    .from("watch_rooms")
    .update({ status: "ended" })
    .eq("id", roomId)
    .eq("host_id", user.id);

  revalidatePath("/rooms");
  revalidatePath(`/rooms/${roomId}`);
  redirect("/rooms");
}

const roomIdSchema = z.string().uuid();

export async function deleteWatchRoomAction(
  roomId: string
): Promise<{ ok: boolean; error?: string }> {
  const parsed = roomIdSchema.safeParse(roomId);
  if (!parsed.success) {
    return { ok: false, error: "Invalid watch room ID." };
  }

  const supabase = await createClient();
  if (!supabase) {
    return { ok: false, error: "Supabase is not configured in .env.local." };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { ok: false, error: "Sign in to delete a watch room." };
  }

  const { data: deleted, error } = await supabase
    .from("watch_rooms")
    .delete()
    .eq("id", parsed.data)
    .eq("host_id", user.id)
    .select("id")
    .maybeSingle();

  if (error) {
    const needsMigration =
      error.code === "42501" ||
      error.message.toLowerCase().includes("permission denied");
    return {
      ok: false,
      error: needsMigration
        ? "Host delete permission isn't enabled yet. Run supabase/migrations/20261226000008_avatars_and_room_delete.sql in Supabase SQL Editor."
        : error.message,
    };
  }

  if (!deleted) {
    return {
      ok: false,
      error: "Only the room host can delete this watch room (or it was already removed).",
    };
  }

  revalidatePath("/rooms");
  revalidatePath("/discover");
  revalidatePath("/dashboard");
  return { ok: true };
}

export async function sendRoomMessageAction(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const parsed = roomMessageSchema.safeParse({
    roomId: formData.get("roomId"),
    body: formData.get("body"),
  });
  if (!parsed.success) {
    return { status: "error", message: parsed.error.issues[0]?.message ?? "Invalid message." };
  }

  const supabase = await createClient();
  if (!supabase) return { status: "error", message: "Supabase not configured." };

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { status: "error", message: "Sign in to chat." };

  const rl = checkRateLimit(`room_msg:${user.id}`, 20, 15_000);
  if (!rl.allowed) {
    return {
      status: "error",
      message: `Slow down! Wait ${rl.retryAfterSeconds}s.`,
    };
  }

  const { error } = await supabase.from("room_messages").insert({
    room_id: parsed.data.roomId,
    sender_id: user.id,
    body: parsed.data.body,
  });

  if (error) return { status: "error", message: error.message };
  return { status: "success" };
}
