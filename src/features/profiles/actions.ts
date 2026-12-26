"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { ActionState } from "@/features/auth/actions";
import {
  MAX_AVATAR_BYTES,
  detectImageMimeFromBytes,
  extensionForAvatarMime,
  extractOwnAvatarStoragePath,
  isSafeAvatarUrl,
} from "./avatar-policy";
import { preferencesUpdateSchema, profileUpdateSchema } from "./schemas";

function firstFieldErrors(
  issues: ReadonlyArray<{ path: PropertyKey[]; message: string }>
): Record<string, string> {
  const map: Record<string, string> = {};
  for (const issue of issues) {
    const key = String(issue.path[0] ?? "form");
    if (!map[key]) {
      map[key] = issue.message;
    }
  }
  return map;
}

function revalidateAvatarRoutes() {
  revalidatePath("/dashboard");
  revalidatePath("/settings");
  revalidatePath("/friends");
  revalidatePath("/messages");
  revalidatePath("/rooms");
}

export async function updateProfileAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const rawAvatar = formData.get("avatarUrl");
  const avatarUrlValue =
    typeof rawAvatar === "string" ? rawAvatar.trim() : null;

  const parsed = profileUpdateSchema.safeParse({
    username: formData.get("username"),
    displayName: formData.get("displayName"),
    bio: formData.get("bio") ?? "",
    status: formData.get("status"),
    profileVisibility: formData.get("profileVisibility"),
    activityVisibility: formData.get("activityVisibility"),
    presenceVisible: formData.get("presenceVisible") === "on",
    avatarUrl: avatarUrlValue,
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Please fix the highlighted profile fields.",
      fieldErrors: firstFieldErrors(parsed.error.issues),
    };
  }

  if (
    parsed.data.avatarUrl &&
    !isSafeAvatarUrl(
      parsed.data.avatarUrl,
      process.env.NEXT_PUBLIC_SUPABASE_URL
    )
  ) {
    return {
      status: "error",
      message: "Choose a catalog avatar or upload an image from your gallery.",
      fieldErrors: { avatarUrl: "Unsupported avatar URL." },
    };
  }

  const supabase = await createClient();
  if (!supabase) {
    return {
      status: "error",
      message: "Supabase is not configured in .env.local.",
    };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      status: "error",
      message: "You must be signed in to update your profile.",
    };
  }

  const normalizedAvatar =
    parsed.data.avatarUrl && parsed.data.avatarUrl.length > 0
      ? parsed.data.avatarUrl
      : null;

  const updatePayload: {
    id: string;
    username: string;
    display_name: string;
    bio: string;
    status: "online" | "idle" | "dnd" | "offline";
    profile_visibility: "public" | "friends" | "private";
    activity_visibility: "public" | "friends" | "hidden";
    presence_visible: boolean;
    onboarding_completed: boolean;
    avatar_url?: string | null;
  } = {
    id: user.id,
    username: parsed.data.username,
    display_name: parsed.data.displayName,
    bio: parsed.data.bio,
    status: parsed.data.status,
    profile_visibility: parsed.data.profileVisibility,
    activity_visibility: parsed.data.activityVisibility,
    presence_visible: parsed.data.presenceVisible,
    onboarding_completed: true,
  };

  if (avatarUrlValue !== null) {
    updatePayload.avatar_url = normalizedAvatar;
  }

  const { error } = await supabase.from("profiles").upsert(updatePayload);

  if (error) {
    if (error.code === "23505") {
      return {
        status: "error",
        message: "That username is already taken. Try another one.",
        fieldErrors: { username: "Username is already in use." },
      };
    }
    return {
      status: "error",
      message: error.message,
    };
  }

  revalidateAvatarRoutes();

  return {
    status: "success",
    message: "Profile and privacy settings saved.",
  };
}

export async function uploadAvatarAction(
  formData: FormData
): Promise<{ ok: boolean; avatarUrl?: string; error?: string }> {
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return { ok: false, error: "Choose an image file from your gallery first." };
  }

  if (file.size > MAX_AVATAR_BYTES) {
    return { ok: false, error: "Image must be 2 MB or smaller." };
  }

  const arrayBuffer = await file.arrayBuffer();
  const bytes = new Uint8Array(arrayBuffer);
  const detectedMime = detectImageMimeFromBytes(bytes);

  if (!detectedMime) {
    return {
      ok: false,
      error: "Only PNG, JPEG, WebP, or GIF image files are supported.",
    };
  }

  const supabase = await createClient();
  if (!supabase) {
    return { ok: false, error: "Supabase is not configured in .env.local." };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { ok: false, error: "Sign in to upload a profile picture." };
  }

  // Look up current avatar so we can clean up stale uploaded objects afterward
  const { data: existingProfile } = await supabase
    .from("profiles")
    .select("avatar_url")
    .eq("id", user.id)
    .maybeSingle();

  const ext = extensionForAvatarMime(detectedMime);
  const objectPath = `${user.id}/avatar-${Date.now()}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from("avatars")
    .upload(objectPath, bytes, {
      contentType: detectedMime,
      cacheControl: "3600",
      upsert: false,
    });

  if (uploadError) {
    const msg = uploadError.message || "Failed to upload image.";
    const needsMigration =
      msg.toLowerCase().includes("bucket") ||
      msg.toLowerCase().includes("not found") ||
      msg.toLowerCase().includes("row-level security");
    return {
      ok: false,
      error: needsMigration
        ? "Storage bucket 'avatars' isn't set up yet. Run supabase/migrations/20261226000008_avatars_and_room_delete.sql in Supabase SQL Editor, then try again."
        : msg,
    };
  }

  const {
    data: { publicUrl },
  } = supabase.storage.from("avatars").getPublicUrl(objectPath);

  const { error: dbError } = await supabase.from("profiles").upsert({
    id: user.id,
    avatar_url: publicUrl,
  });

  if (dbError) {
    // Clean up newly uploaded orphan file
    await supabase.storage.from("avatars").remove([objectPath]);
    return { ok: false, error: dbError.message };
  }

  const previousPath = extractOwnAvatarStoragePath(
    existingProfile?.avatar_url,
    user.id
  );
  if (previousPath && previousPath !== objectPath) {
    await supabase.storage.from("avatars").remove([previousPath]);
  }

  revalidateAvatarRoutes();
  return { ok: true, avatarUrl: publicUrl };
}

export async function updatePreferencesAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const rawVolume = Number.parseFloat(String(formData.get("ambientSoundVolume") ?? "0.2"));
  const parsed = preferencesUpdateSchema.safeParse({
    reducedMotion: formData.get("reducedMotion") === "on",
    ambientSoundEnabled: formData.get("ambientSoundEnabled") === "on",
    ambientSoundVolume: Number.isFinite(rawVolume) ? rawVolume : 0.2,
    notificationsEnabled: formData.get("notificationsEnabled") === "on",
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Please check your preference values.",
      fieldErrors: firstFieldErrors(parsed.error.issues),
    };
  }

  const supabase = await createClient();
  if (!supabase) {
    return {
      status: "error",
      message: "Supabase is not configured in .env.local.",
    };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      status: "error",
      message: "You must be signed in to update preferences.",
    };
  }

  const { error } = await supabase.from("user_preferences").upsert({
    user_id: user.id,
    reduced_motion: parsed.data.reducedMotion,
    ambient_sound_enabled: parsed.data.ambientSoundEnabled,
    ambient_sound_volume: parsed.data.ambientSoundVolume,
    notifications_enabled: parsed.data.notificationsEnabled,
  });

  if (error) {
    return {
      status: "error",
      message: error.message,
    };
  }

  revalidatePath("/settings");

  return {
    status: "success",
    message: "Experience preferences saved.",
  };
}
