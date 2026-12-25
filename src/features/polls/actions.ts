"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { ActionState } from "@/features/auth/actions";
import { createPollSchema, votePollSchema } from "./schemas";

export async function createPollAction(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const rawOptions = String(formData.get("options") ?? "")
    .split("\n")
    .map((o) => o.trim())
    .filter(Boolean);

  const parsed = createPollSchema.safeParse({
    roomId: formData.get("roomId"),
    question: formData.get("question"),
    options: rawOptions,
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.issues[0]?.message ?? "Check your poll details.",
    };
  }

  const supabase = await createClient();
  if (!supabase) return { status: "error", message: "Supabase not configured." };

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { status: "error", message: "Sign in first." };

  const { error } = await supabase.from("room_polls").insert({
    room_id: parsed.data.roomId,
    created_by: user.id,
    question: parsed.data.question,
    options: parsed.data.options,
  });

  if (error) return { status: "error", message: error.message };
  revalidatePath(`/rooms/${parsed.data.roomId}`);
  return { status: "success", message: "Poll created." };
}

export async function votePollAction(formData: FormData): Promise<void> {
  const parsed = votePollSchema.safeParse({
    pollId: formData.get("pollId"),
    optionIndex: formData.get("optionIndex"),
  });
  if (!parsed.success) return;

  const supabase = await createClient();
  if (!supabase) return;

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  await supabase.from("room_poll_votes").upsert({
    poll_id: parsed.data.pollId,
    user_id: user.id,
    option_index: parsed.data.optionIndex,
  });

  const roomId = String(formData.get("roomId") ?? "");
  if (roomId) revalidatePath(`/rooms/${roomId}`);
}

export async function closePollAction(formData: FormData): Promise<void> {
  const pollId = String(formData.get("pollId") ?? "");
  const roomId = String(formData.get("roomId") ?? "");
  if (!pollId) return;

  const supabase = await createClient();
  if (!supabase) return;

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  await supabase
    .from("room_polls")
    .update({ is_open: false })
    .eq("id", pollId);

  if (roomId) revalidatePath(`/rooms/${roomId}`);
}
