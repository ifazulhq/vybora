"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { ActionState } from "@/features/auth/actions";
import { extractYouTubeVideoId } from "@/features/watch-rooms/schemas";
import { addWatchlistItemSchema, createWatchlistSchema } from "./schemas";

export async function createWatchlistAction(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const parsed = createWatchlistSchema.safeParse({
    title: formData.get("title"),
    description: formData.get("description") ?? "",
    visibility: formData.get("visibility") ?? "private",
  });
  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.issues[0]?.message ?? "Invalid watchlist details.",
    };
  }

  const supabase = await createClient();
  if (!supabase) return { status: "error", message: "Supabase not configured." };

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { status: "error", message: "Sign in first." };

  const { error } = await supabase.from("watchlists").insert({
    owner_id: user.id,
    title: parsed.data.title,
    description: parsed.data.description,
    visibility: parsed.data.visibility,
  });

  if (error) return { status: "error", message: error.message };
  revalidatePath("/watchlists");
  return { status: "success", message: "Watchlist created." };
}

export async function addWatchlistItemAction(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const parsed = addWatchlistItemSchema.safeParse({
    watchlistId: formData.get("watchlistId"),
    title: formData.get("title"),
    youtubeInput: formData.get("youtubeInput"),
  });
  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.issues[0]?.message ?? "Invalid item details.",
    };
  }

  const videoId = extractYouTubeVideoId(parsed.data.youtubeInput);
  if (!videoId) {
    return {
      status: "error",
      message: "Enter a valid YouTube URL or 11-character video ID.",
    };
  }

  const supabase = await createClient();
  if (!supabase) return { status: "error", message: "Supabase not configured." };

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { status: "error", message: "Sign in first." };

  const { error } = await supabase.from("watchlist_items").insert({
    watchlist_id: parsed.data.watchlistId,
    added_by: user.id,
    title: parsed.data.title,
    youtube_video_id: videoId,
  });

  if (error) return { status: "error", message: error.message };
  revalidatePath("/watchlists");
  return { status: "success", message: "Added to watchlist." };
}

export async function deleteWatchlistItemAction(formData: FormData): Promise<void> {
  const itemId = String(formData.get("itemId") ?? "");
  if (!itemId) return;

  const supabase = await createClient();
  if (!supabase) return;

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  await supabase
    .from("watchlist_items")
    .delete()
    .eq("id", itemId)
    .eq("added_by", user.id);
  revalidatePath("/watchlists");
}

export async function deleteWatchlistAction(formData: FormData): Promise<void> {
  const watchlistId = String(formData.get("watchlistId") ?? "");
  if (!watchlistId) return;

  const supabase = await createClient();
  if (!supabase) return;

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  await supabase
    .from("watchlists")
    .delete()
    .eq("id", watchlistId)
    .eq("owner_id", user.id);
  revalidatePath("/watchlists");
}
