export type ProfileStatus = "online" | "idle" | "dnd" | "offline";
export type ProfileVisibility = "public" | "friends" | "private";
export type ActivityVisibility = "public" | "friends" | "hidden";

export type ProfileRow = {
  id: string;
  username: string | null;
  display_name: string;
  bio: string;
  avatar_url: string | null;
  banner_url: string | null;
  status: ProfileStatus;
  profile_visibility: ProfileVisibility;
  activity_visibility: ActivityVisibility;
  presence_visible: boolean;
  onboarding_completed: boolean;
  created_at: string;
  updated_at: string;
};

export type UserPreferencesRow = {
  user_id: string;
  reduced_motion: boolean;
  ambient_sound_enabled: boolean;
  ambient_sound_volume: number;
  notifications_enabled: boolean;
  updated_at: string;
};

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: ProfileRow;
        Insert: Partial<ProfileRow> & { id: string };
        Update: Partial<Omit<ProfileRow, "id" | "created_at">>;
        Relationships: [];
      };
      user_preferences: {
        Row: UserPreferencesRow;
        Insert: Partial<UserPreferencesRow> & { user_id: string };
        Update: Partial<Omit<UserPreferencesRow, "user_id">>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
