"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { ActionState } from "@/features/auth/actions";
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

export async function updateProfileAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const parsed = profileUpdateSchema.safeParse({
    username: formData.get("username"),
    displayName: formData.get("displayName"),
    bio: formData.get("bio") ?? "",
    status: formData.get("status"),
    profileVisibility: formData.get("profileVisibility"),
    activityVisibility: formData.get("activityVisibility"),
    presenceVisible: formData.get("presenceVisible") === "on",
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Please fix the highlighted profile fields.",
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
      message: "You must be signed in to update your profile.",
    };
  }

  const { error } = await supabase.from("profiles").upsert({
    id: user.id,
    username: parsed.data.username,
    display_name: parsed.data.displayName,
    bio: parsed.data.bio,
    status: parsed.data.status,
    profile_visibility: parsed.data.profileVisibility,
    activity_visibility: parsed.data.activityVisibility,
    presence_visible: parsed.data.presenceVisible,
    onboarding_completed: true,
  });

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

  revalidatePath("/dashboard");
  revalidatePath("/settings");

  return {
    status: "success",
    message: "Profile and privacy settings saved.",
  };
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
