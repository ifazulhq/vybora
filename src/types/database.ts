export type ProfileStatus = "online" | "idle" | "dnd" | "offline";
export type ProfileVisibility = "public" | "friends" | "private";
export type ActivityVisibility = "public" | "friends" | "hidden";
export type FriendRequestStatus = "pending" | "accepted" | "declined" | "cancelled";
export type CommunityVisibility = "public" | "private" | "invite_only";
export type CommunityRole = "owner" | "admin" | "moderator" | "member";
export type ChannelType = "text" | "voice" | "watch";
export type ConversationKind = "dm" | "group";
export type NotificationType =
  | "friend_request"
  | "friend_accepted"
  | "message"
  | "community_invite"
  | "system";
export type ReportTargetType = "user" | "message" | "community" | "room";
export type RoomVisibility = "public" | "private" | "invite_only";
export type RoomStatus = "active" | "ended";
export type RoomRole = "host" | "co_host" | "viewer";
export type PlaybackStatus = "idle" | "playing" | "paused";
export type EventVisibility = "public" | "private";
export type EventRsvpStatus = "going" | "interested";

export type WatchlistRow = {
  id: string;
  owner_id: string;
  title: string;
  description: string;
  visibility: "public" | "private";
  created_at: string;
  updated_at: string;
};

export type WatchlistItemRow = {
  id: string;
  watchlist_id: string;
  added_by: string;
  title: string;
  youtube_video_id: string;
  position: number;
  created_at: string;
};

export type RoomPollRow = {
  id: string;
  room_id: string;
  created_by: string;
  question: string;
  options: string[];
  is_open: boolean;
  created_at: string;
};

export type RoomPollVoteRow = {
  poll_id: string;
  user_id: string;
  option_index: number;
  created_at: string;
};

export type EventRow = {
  id: string;
  title: string;
  description: string;
  category: string;
  visibility: EventVisibility;
  starts_at: string;
  ends_at: string | null;
  host_id: string;
  room_id: string | null;
  community_id: string | null;
  created_at: string;
  updated_at: string;
};

export type EventRsvpRow = {
  event_id: string;
  user_id: string;
  status: EventRsvpStatus;
  created_at: string;
};

export type WatchRoomRow = {
  id: string;
  code: string;
  title: string;
  description: string;
  category: string;
  visibility: RoomVisibility;
  status: RoomStatus;
  is_locked: boolean;
  capacity: number;
  host_id: string;
  community_id: string | null;
  created_at: string;
  updated_at: string;
};

export type RoomParticipantRow = {
  room_id: string;
  user_id: string;
  role: RoomRole;
  joined_at: string;
  last_seen_at: string;
};

export type RoomInviteRow = {
  id: string;
  room_id: string;
  token: string;
  created_by: string;
  max_uses: number | null;
  uses_count: number;
  expires_at: string | null;
  created_at: string;
};

export type RoomPlaybackStateRow = {
  room_id: string;
  provider: "youtube";
  youtube_video_id: string | null;
  status: PlaybackStatus;
  position_seconds: number;
  playback_rate: number;
  version: number;
  updated_by: string | null;
  updated_at: string;
};

export type RoomMessageRow = {
  id: string;
  room_id: string;
  sender_id: string;
  body: string;
  created_at: string;
};
export type ReportReason =
  | "spam"
  | "harassment"
  | "unsafe_content"
  | "impersonation"
  | "other";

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

export type FriendRequestRow = {
  id: string;
  sender_id: string;
  receiver_id: string;
  status: FriendRequestStatus;
  created_at: string;
  updated_at: string;
};

export type FriendshipRow = {
  user_a_id: string;
  user_b_id: string;
  created_at: string;
};

export type BlockRow = {
  blocker_id: string;
  blocked_id: string;
  created_at: string;
};

export type CommunityRow = {
  id: string;
  slug: string;
  name: string;
  description: string;
  rules: string;
  visibility: CommunityVisibility;
  owner_id: string;
  created_at: string;
  updated_at: string;
};

export type CommunityMembershipRow = {
  community_id: string;
  user_id: string;
  role: CommunityRole;
  joined_at: string;
};

export type CommunityChannelRow = {
  id: string;
  community_id: string;
  name: string;
  type: ChannelType;
  description: string;
  position: number;
  created_at: string;
};

export type ConversationRow = {
  id: string;
  kind: ConversationKind;
  title: string;
  created_by: string;
  created_at: string;
  updated_at: string;
};

export type ConversationParticipantRow = {
  conversation_id: string;
  user_id: string;
  last_read_at: string | null;
  joined_at: string;
};

export type MessageRow = {
  id: string;
  channel_id: string | null;
  conversation_id: string | null;
  sender_id: string;
  body: string;
  reply_to_id: string | null;
  edited_at: string | null;
  deleted_at: string | null;
  created_at: string;
};

export type MessageReactionRow = {
  message_id: string;
  user_id: string;
  emoji: string;
  created_at: string;
};

export type NotificationRow = {
  id: string;
  user_id: string;
  type: NotificationType;
  title: string;
  body: string;
  href: string | null;
  read_at: string | null;
  created_at: string;
};

export type ReportRow = {
  id: string;
  reporter_id: string;
  target_type: ReportTargetType;
  target_id: string;
  reason: ReportReason;
  details: string;
  status: "open" | "reviewed" | "dismissed";
  created_at: string;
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
      friend_requests: {
        Row: FriendRequestRow;
        Insert: Omit<FriendRequestRow, "id" | "created_at" | "updated_at"> & {
          id?: string;
        };
        Update: Partial<Pick<FriendRequestRow, "status">>;
        Relationships: [];
      };
      friendships: {
        Row: FriendshipRow;
        Insert: Omit<FriendshipRow, "created_at">;
        Update: never;
        Relationships: [];
      };
      blocks: {
        Row: BlockRow;
        Insert: Omit<BlockRow, "created_at">;
        Update: never;
        Relationships: [];
      };
      communities: {
        Row: CommunityRow;
        Insert: Omit<
          CommunityRow,
          "id" | "created_at" | "updated_at" | "description" | "rules"
        > & {
          id?: string;
          description?: string;
          rules?: string;
        };
        Update: Partial<
          Pick<CommunityRow, "name" | "description" | "rules" | "visibility">
        >;
        Relationships: [];
      };
      community_memberships: {
        Row: CommunityMembershipRow;
        Insert: Omit<CommunityMembershipRow, "joined_at">;
        Update: Partial<Pick<CommunityMembershipRow, "role">>;
        Relationships: [];
      };
      community_channels: {
        Row: CommunityChannelRow;
        Insert: Omit<
          CommunityChannelRow,
          "id" | "created_at" | "description" | "position"
        > & {
          id?: string;
          description?: string;
          position?: number;
        };
        Update: Partial<
          Pick<CommunityChannelRow, "name" | "description" | "position">
        >;
        Relationships: [];
      };
      conversations: {
        Row: ConversationRow;
        Insert: Omit<
          ConversationRow,
          "id" | "created_at" | "updated_at" | "title"
        > & {
          id?: string;
          title?: string;
        };
        Update: Partial<Pick<ConversationRow, "title">>;
        Relationships: [];
      };
      conversation_participants: {
        Row: ConversationParticipantRow;
        Insert: Omit<ConversationParticipantRow, "joined_at" | "last_read_at"> & {
          last_read_at?: string | null;
        };
        Update: Partial<Pick<ConversationParticipantRow, "last_read_at">>;
        Relationships: [];
      };
      messages: {
        Row: MessageRow;
        Insert: {
          channel_id?: string | null;
          conversation_id?: string | null;
          sender_id: string;
          body: string;
          reply_to_id?: string | null;
        };
        Update: Partial<Pick<MessageRow, "body" | "edited_at" | "deleted_at">>;
        Relationships: [];
      };
      message_reactions: {
        Row: MessageReactionRow;
        Insert: Omit<MessageReactionRow, "created_at">;
        Update: never;
        Relationships: [];
      };
      notifications: {
        Row: NotificationRow;
        Insert: Omit<
          NotificationRow,
          "id" | "created_at" | "read_at" | "body" | "href"
        > & {
          id?: string;
          body?: string;
          href?: string | null;
        };
        Update: Partial<Pick<NotificationRow, "read_at">>;
        Relationships: [];
      };
      reports: {
        Row: ReportRow;
        Insert: Omit<ReportRow, "id" | "created_at" | "status" | "details"> & {
          details?: string;
        };
        Update: never;
        Relationships: [];
      };
      watch_rooms: {
        Row: WatchRoomRow;
        Insert: Omit<
          WatchRoomRow,
          | "id"
          | "created_at"
          | "updated_at"
          | "description"
          | "category"
          | "status"
          | "is_locked"
          | "capacity"
          | "community_id"
        > & {
          id?: string;
          description?: string;
          category?: string;
          status?: RoomStatus;
          is_locked?: boolean;
          capacity?: number;
          community_id?: string | null;
        };
        Update: Partial<
          Pick<
            WatchRoomRow,
            "title" | "description" | "category" | "visibility" | "status" | "is_locked" | "capacity"
          >
        >;
        Relationships: [];
      };
      room_participants: {
        Row: RoomParticipantRow;
        Insert: Omit<RoomParticipantRow, "joined_at" | "last_seen_at"> & {
          last_seen_at?: string;
        };
        Update: Partial<Pick<RoomParticipantRow, "role" | "last_seen_at">>;
        Relationships: [];
      };
      room_invites: {
        Row: RoomInviteRow;
        Insert: Omit<RoomInviteRow, "id" | "created_at" | "uses_count" | "max_uses" | "expires_at"> & {
          id?: string;
          max_uses?: number | null;
          expires_at?: string | null;
        };
        Update: Partial<Pick<RoomInviteRow, "uses_count">>;
        Relationships: [];
      };
      room_playback_state: {
        Row: RoomPlaybackStateRow;
        Insert: Partial<Omit<RoomPlaybackStateRow, "room_id">> & {
          room_id: string;
        };
        Update: Partial<Omit<RoomPlaybackStateRow, "room_id">>;
        Relationships: [];
      };
      room_messages: {
        Row: RoomMessageRow;
        Insert: Omit<RoomMessageRow, "id" | "created_at">;
        Update: never;
        Relationships: [];
      };
      events: {
        Row: EventRow;
        Insert: Omit<
          EventRow,
          "id" | "created_at" | "updated_at" | "description" | "category" | "ends_at" | "room_id" | "community_id"
        > & {
          id?: string;
          description?: string;
          category?: string;
          ends_at?: string | null;
          room_id?: string | null;
          community_id?: string | null;
        };
        Update: Partial<
          Pick<EventRow, "title" | "description" | "category" | "visibility" | "starts_at" | "ends_at">
        >;
        Relationships: [];
      };
      event_rsvps: {
        Row: EventRsvpRow;
        Insert: Omit<EventRsvpRow, "created_at">;
        Update: Partial<Pick<EventRsvpRow, "status">>;
        Relationships: [];
      };
      watchlists: {
        Row: WatchlistRow;
        Insert: Omit<
          WatchlistRow,
          "id" | "created_at" | "updated_at" | "description"
        > & {
          id?: string;
          description?: string;
        };
        Update: Partial<Pick<WatchlistRow, "title" | "description" | "visibility">>;
        Relationships: [];
      };
      watchlist_items: {
        Row: WatchlistItemRow;
        Insert: Omit<WatchlistItemRow, "id" | "created_at" | "position"> & {
          id?: string;
          position?: number;
        };
        Update: Partial<Pick<WatchlistItemRow, "title" | "position">>;
        Relationships: [];
      };
      room_polls: {
        Row: RoomPollRow;
        Insert: Omit<RoomPollRow, "id" | "created_at" | "is_open"> & {
          id?: string;
          is_open?: boolean;
        };
        Update: Partial<Pick<RoomPollRow, "is_open">>;
        Relationships: [];
      };
      room_poll_votes: {
        Row: RoomPollVoteRow;
        Insert: Omit<RoomPollVoteRow, "created_at">;
        Update: Partial<Pick<RoomPollVoteRow, "option_index">>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      is_blocked: {
        Args: { u1: string; u2: string };
        Returns: boolean;
      };
      is_community_member: {
        Args: { p_community_id: string; p_user_id: string };
        Returns: boolean;
      };
      has_community_role: {
        Args: { p_community_id: string; p_user_id: string; p_roles: string[] };
        Returns: boolean;
      };
      is_conversation_participant: {
        Args: { p_conversation_id: string; p_user_id: string };
        Returns: boolean;
      };
      can_access_channel: {
        Args: { p_channel_id: string; p_user_id: string };
        Returns: boolean;
      };
      is_room_participant: {
        Args: { p_room_id: string; p_user_id: string };
        Returns: boolean;
      };
      has_room_role: {
        Args: { p_room_id: string; p_user_id: string; p_roles: string[] };
        Returns: boolean;
      };
      join_watch_room: {
        Args: { p_room_id: string; p_invite_token?: string | null };
        Returns: string;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
