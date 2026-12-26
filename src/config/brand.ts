export const BRAND = {
  name: "VYBORA",
  tagline: "ENTER YOUR WORLD.",
  world: "Neon Nexus",
  description:
    "Bring friends and communities together to watch, play, chat, and share experiences in immersive social spaces.",
  colors: {
    void: "#080810",
    space: "#11111D",
    obsidian: "#1A1929",
    purple: "#914CFF",
    cyan: "#00D5FF",
    pink: "#FF4FC8",
    ice: "#F5F3FF",
    soft: "#9996AE",
  },
} as const;

export const NAV_LINKS = [
  { href: "#watch", label: "Watch" },
  { href: "#communities", label: "Communities" },
  { href: "#communicate", label: "Voice & Share" },
  { href: "#discover", label: "Discover" },
] as const;

export interface PreviewRoom {
  id: string;
  title: string;
  category: string;
  mode: "YouTube Sync" | "Screen Share" | "Voice Lounge";
  visibility: "Public";
  description: string;
  accent: "purple" | "cyan" | "pink";
}

/**
 * Illustrative concept previews for the Neon Nexus landing experience.
 */
export const CONCEPT_ROOMS: readonly PreviewRoom[] = [
  {
    id: "NX-014",
    title: "Midnight Sci-Fi Shorts",
    category: "Cinema",
    mode: "YouTube Sync",
    visibility: "Public",
    description: "Host-synchronized official embeds with live reactions and drift-corrected playback.",
    accent: "purple",
  },
  {
    id: "NX-028",
    title: "Shader & Voxel Jam",
    category: "Creative",
    mode: "Screen Share",
    visibility: "Public",
    description: "Adaptive WebRTC screen sharing over an SFU with explicit browser capture controls.",
    accent: "cyan",
  },
  {
    id: "NX-041",
    title: "After-Hours Lo-Fi Deck",
    category: "Hangout",
    mode: "Voice Lounge",
    visibility: "Public",
    description: "Low-clutter spatial audio lounge with active-speaker layout and per-user volume.",
    accent: "pink",
  },
] as const;

export const COMMUNITY_PILLARS = [
  {
    code: "ROLES",
    title: "Owner, Admin, Moderator & Member",
    detail: "Explicit server-verified permissions across text, voice, and watch channels.",
  },
  {
    code: "MODES",
    title: "Public, Private & Invite-Only",
    detail: "Private rooms stay invisible to discovery, with expiry-controlled invite links.",
  },
  {
    code: "SAFETY",
    title: "Blocks, Reports & Audit Trail",
    detail: "Consistent block enforcement across messaging, invites, and presence visibility.",
  },
] as const;

export const NEXUS_CAPABILITIES = [
  { code: "SYNC", label: "Official YouTube Watch Rooms", accent: "purple" },
  { code: "EMBEDS", label: "Vimeo & Twitch Official Embeds", accent: "gold" },
  { code: "SFU", label: "Adaptive Screen Share & Voice", accent: "cyan" },
  { code: "3D", label: "Virtual Cinema & Voxel Lounge", accent: "pink" },
  { code: "SOCIAL", label: "Communities, DMs, Events & Polls", accent: "mint" },
] as const;
