"use client";

import { useActionState } from "react";
import { AlertCircle, CheckCircle2, Loader2, Save } from "lucide-react";
import type { ActionState } from "@/features/auth/actions";
import {
  updatePreferencesAction,
  updateProfileAction,
} from "@/features/profiles/actions";
import type { ProfileRow, UserPreferencesRow } from "@/types/database";
import { AvatarPicker } from "@/components/profile/AvatarPicker";

const INITIAL_STATE: ActionState = { status: "idle" };

function Feedback({ state }: { state: ActionState }) {
  if (state.status === "idle" || !state.message) return null;
  const isError = state.status === "error";
  return (
    <div
      role={isError ? "alert" : "status"}
      className={`flex items-start gap-2 rounded-xl border p-3 text-xs ${
        isError
          ? "border-danger/40 bg-danger/10 text-ice"
          : "border-success/40 bg-success/10 text-ice"
      }`}
    >
      {isError ? (
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-danger" aria-hidden="true" />
      ) : (
        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden="true" />
      )}
      <span>{state.message}</span>
    </div>
  );
}

export function ProfileSettingsForm({
  profile,
  preferences,
}: {
  profile: ProfileRow | null;
  preferences: UserPreferencesRow | null;
}) {
  const [profileState, profileAction, profilePending] = useActionState(
    updateProfileAction,
    INITIAL_STATE
  );
  const [prefState, prefAction, prefPending] = useActionState(
    updatePreferencesAction,
    INITIAL_STATE
  );

  return (
    <div className="space-y-8">
      {/* Profile & privacy */}
      <form
        action={profileAction}
        className="space-y-5 rounded-2xl border border-border-subtle bg-space p-6"
      >
        <div>
          <h2 className="font-display text-lg font-semibold text-ice">
            Profile &amp; Privacy
          </h2>
          <p className="mt-1 text-xs text-soft">
            Saved directly to Supabase PostgreSQL under your Row Level Security policy.
          </p>
        </div>

        <Feedback state={profileState} />

        <AvatarPicker
          initialUrl={profile?.avatar_url ?? null}
          displayName={profile?.display_name || profile?.username || "Explorer"}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="settings-username"
              className="mb-1.5 block text-xs font-medium text-ice"
            >
              Username
            </label>
            <input
              id="settings-username"
              name="username"
              type="text"
              required
              defaultValue={profile?.username ?? ""}
              placeholder="neon_voyager"
              className="w-full rounded-lg border border-border-subtle bg-void/80 px-3.5 py-2.5 font-mono text-sm text-ice placeholder:text-soft/50 focus:border-cyan focus:outline-none"
            />
            {profileState.fieldErrors?.username ? (
              <p className="mt-1 text-xs text-danger">
                {profileState.fieldErrors.username}
              </p>
            ) : (
              <p className="mt-1 text-[11px] text-soft">
                3–24 lowercase letters, numbers, or underscores.
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="settings-display-name"
              className="mb-1.5 block text-xs font-medium text-ice"
            >
              Display name
            </label>
            <input
              id="settings-display-name"
              name="displayName"
              type="text"
              required
              defaultValue={profile?.display_name ?? ""}
              placeholder="Nova"
              className="w-full rounded-lg border border-border-subtle bg-void/80 px-3.5 py-2.5 text-sm text-ice placeholder:text-soft/50 focus:border-cyan focus:outline-none"
            />
            {profileState.fieldErrors?.displayName ? (
              <p className="mt-1 text-xs text-danger">
                {profileState.fieldErrors.displayName}
              </p>
            ) : null}
          </div>
        </div>

        <div>
          <label
            htmlFor="settings-bio"
            className="mb-1.5 block text-xs font-medium text-ice"
          >
            Bio
          </label>
          <textarea
            id="settings-bio"
            name="bio"
            rows={3}
            maxLength={280}
            defaultValue={profile?.bio ?? ""}
            placeholder="Tell your communities what you like to watch or share."
            className="w-full rounded-lg border border-border-subtle bg-void/80 px-3.5 py-2.5 text-sm text-ice placeholder:text-soft/50 focus:border-cyan focus:outline-none"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label
              htmlFor="settings-status"
              className="mb-1.5 block text-xs font-medium text-ice"
            >
              Status
            </label>
            <select
              id="settings-status"
              name="status"
              defaultValue={profile?.status ?? "online"}
              className="w-full rounded-lg border border-border-subtle bg-void/80 px-3 py-2.5 text-sm text-ice focus:border-cyan focus:outline-none"
            >
              <option value="online">Online</option>
              <option value="idle">Idle</option>
              <option value="dnd">Do not disturb</option>
              <option value="offline">Appear offline</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="settings-profile-visibility"
              className="mb-1.5 block text-xs font-medium text-ice"
            >
              Profile visibility
            </label>
            <select
              id="settings-profile-visibility"
              name="profileVisibility"
              defaultValue={profile?.profile_visibility ?? "public"}
              className="w-full rounded-lg border border-border-subtle bg-void/80 px-3 py-2.5 text-sm text-ice focus:border-cyan focus:outline-none"
            >
              <option value="public">Public</option>
              <option value="friends">Friends only</option>
              <option value="private">Private</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="settings-activity-visibility"
              className="mb-1.5 block text-xs font-medium text-ice"
            >
              Activity visibility
            </label>
            <select
              id="settings-activity-visibility"
              name="activityVisibility"
              defaultValue={profile?.activity_visibility ?? "friends"}
              className="w-full rounded-lg border border-border-subtle bg-void/80 px-3 py-2.5 text-sm text-ice focus:border-cyan focus:outline-none"
            >
              <option value="public">Public</option>
              <option value="friends">Friends only</option>
              <option value="hidden">Hidden</option>
            </select>
          </div>
        </div>

        <label className="flex items-center gap-3 rounded-xl border border-border-subtle bg-void/60 p-3.5 text-sm text-ice cursor-pointer">
          <input
            type="checkbox"
            name="presenceVisible"
            defaultChecked={profile?.presence_visible ?? true}
            className="h-4 w-4 accent-cyan"
          />
          <span>
            Show my online presence to eligible friends and community members
          </span>
        </label>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={profilePending}
            className="inline-flex items-center gap-2 rounded-lg border border-purple/60 bg-purple px-5 py-2.5 text-sm font-medium text-ice transition-colors hover:bg-[#a063ff] disabled:opacity-50"
          >
            {profilePending ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Save className="h-4 w-4" aria-hidden="true" />
            )}
            {profilePending ? "Saving…" : "Save profile"}
          </button>
        </div>
      </form>

      {/* Experience & accessibility preferences */}
      <form
        action={prefAction}
        className="space-y-5 rounded-2xl border border-border-subtle bg-space p-6"
      >
        <div>
          <h2 className="font-display text-lg font-semibold text-ice">
            Accessibility, Motion &amp; Audio
          </h2>
          <p className="mt-1 text-xs text-soft">
            Synced to your account preferences.
          </p>
        </div>

        <Feedback state={prefState} />

        <div className="space-y-3">
          <label className="flex items-center gap-3 rounded-xl border border-border-subtle bg-void/60 p-3.5 text-sm text-ice cursor-pointer">
            <input
              type="checkbox"
              name="reducedMotion"
              defaultChecked={preferences?.reduced_motion ?? false}
              className="h-4 w-4 accent-cyan"
            />
            <span>Prefer reduced motion and static Neon Nexus visuals</span>
          </label>

          <label className="flex items-center gap-3 rounded-xl border border-border-subtle bg-void/60 p-3.5 text-sm text-ice cursor-pointer">
            <input
              type="checkbox"
              name="ambientSoundEnabled"
              defaultChecked={preferences?.ambient_sound_enabled ?? false}
              className="h-4 w-4 accent-cyan"
            />
            <span>Allow ambient audio after user interaction</span>
          </label>

          <div className="rounded-xl border border-border-subtle bg-void/60 p-3.5">
            <label
              htmlFor="settings-volume"
              className="block text-xs font-medium text-ice"
            >
              Default ambient volume
            </label>
            <input
              id="settings-volume"
              name="ambientSoundVolume"
              type="range"
              min={0}
              max={1}
              step={0.05}
              defaultValue={preferences?.ambient_sound_volume ?? 0.2}
              className="mt-2 w-full max-w-xs accent-cyan"
            />
          </div>

          <label className="flex items-center gap-3 rounded-xl border border-border-subtle bg-void/60 p-3.5 text-sm text-ice cursor-pointer">
            <input
              type="checkbox"
              name="notificationsEnabled"
              defaultChecked={preferences?.notifications_enabled ?? true}
              className="h-4 w-4 accent-cyan"
            />
            <span>Enable in-app notifications</span>
          </label>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={prefPending}
            className="inline-flex items-center gap-2 rounded-lg border border-border-strong bg-obsidian px-5 py-2.5 text-sm font-medium text-ice transition-colors hover:bg-surface-elevated disabled:opacity-50"
          >
            {prefPending ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Save className="h-4 w-4" aria-hidden="true" />
            )}
            {prefPending ? "Saving…" : "Save preferences"}
          </button>
        </div>
      </form>
    </div>
  );
}
