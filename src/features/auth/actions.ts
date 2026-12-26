"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getAppUrl } from "@/lib/supabase/env";
import { sanitizeNextPath } from "./schemas";

export interface ActionState {
  status: "idle" | "error" | "success";
  message?: string;
  fieldErrors?: Record<string, string>;
}

/**
 * VYBORA uses Google OAuth exclusively for sign-in and account creation.
 * Email/password Server Actions have been removed to enforce Google-only access
 * and avoid Supabase built-in email rate limits.
 */
export async function signInWithGoogleAction(formData: FormData): Promise<never> {
  const next = sanitizeNextPath(String(formData.get("next") ?? "/dashboard"));
  const supabase = await createClient();
  if (!supabase) {
    redirect("/login?error=unconfigured");
  }

  const appUrl = getAppUrl();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${appUrl}/auth/callback?next=${encodeURIComponent(next)}`,
      queryParams: {
        prompt: "select_account",
      },
    },
  });

  if (error || !data.url) {
    redirect("/login?error=oauth_failed");
  }

  redirect(data.url);
}

export async function signOutAction(): Promise<never> {
  const supabase = await createClient();
  if (supabase) {
    await supabase.auth.signOut();
  }
  redirect("/");
}
