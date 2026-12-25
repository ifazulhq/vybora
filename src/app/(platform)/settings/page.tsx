import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { ProfileSettingsForm } from "@/components/dashboard/ProfileSettingsForm";
import { StatusBadge } from "@/components/ui/StatePatterns";

export const metadata: Metadata = {
  title: "Settings",
  description: "Manage your VYBORA profile, privacy, and preferences.",
};

export default async function SettingsPage() {
  const supabase = await createClient();
  if (!supabase) return null;

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const [{ data: profile }, { data: preferences }] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
    supabase
      .from("user_preferences")
      .select("*")
      .eq("user_id", user.id)
      .maybeSingle(),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <StatusBadge tone="purple">Settings</StatusBadge>
        <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-ice">
          Profile &amp; Preferences
        </h1>
        <p className="mt-1.5 text-sm text-soft">
          Control how others see you and customize your Neon Nexus experience.
        </p>
      </div>

      <ProfileSettingsForm profile={profile} preferences={preferences} />
    </div>
  );
}
