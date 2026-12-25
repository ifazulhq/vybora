"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { ActionState } from "@/features/auth/actions";
import { createEventSchema, rsvpSchema } from "./schemas";

export async function createEventAction(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const parsed = createEventSchema.safeParse({
    title: formData.get("title"),
    description: formData.get("description") ?? "",
    category: formData.get("category") ?? "Watch Party",
    visibility: formData.get("visibility") ?? "public",
    startsAt: formData.get("startsAt"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.issues[0]?.message ?? "Check your event details.",
    };
  }

  const startsDate = new Date(parsed.data.startsAt);
  if (Number.isNaN(startsDate.getTime())) {
    return { status: "error", message: "Invalid start date/time." };
  }

  const supabase = await createClient();
  if (!supabase) return { status: "error", message: "Supabase not configured." };

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { status: "error", message: "Sign in to schedule an event." };

  const { error } = await supabase.from("events").insert({
    title: parsed.data.title,
    description: parsed.data.description,
    category: parsed.data.category,
    visibility: parsed.data.visibility,
    starts_at: startsDate.toISOString(),
    host_id: user.id,
  });

  if (error) return { status: "error", message: error.message };

  revalidatePath("/events");
  return { status: "success", message: "Event scheduled." };
}

export async function rsvpEventAction(formData: FormData): Promise<void> {
  const parsed = rsvpSchema.safeParse({
    eventId: formData.get("eventId"),
    status: formData.get("status"),
  });
  if (!parsed.success) return;

  const supabase = await createClient();
  if (!supabase) return;

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  if (parsed.data.status === "remove") {
    await supabase
      .from("event_rsvps")
      .delete()
      .eq("event_id", parsed.data.eventId)
      .eq("user_id", user.id);
  } else {
    await supabase.from("event_rsvps").upsert({
      event_id: parsed.data.eventId,
      user_id: user.id,
      status: parsed.data.status,
    });
  }

  revalidatePath("/events");
}

export async function deleteEventAction(formData: FormData): Promise<void> {
  const eventId = String(formData.get("eventId") ?? "");
  if (!eventId) return;

  const supabase = await createClient();
  if (!supabase) return;

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  await supabase
    .from("events")
    .delete()
    .eq("id", eventId)
    .eq("host_id", user.id);

  revalidatePath("/events");
}
