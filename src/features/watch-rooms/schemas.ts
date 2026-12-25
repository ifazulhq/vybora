import { z } from "zod";

const VIDEO_ID_REGEX = /^[A-Za-z0-9_-]{11}$/;

/**
 * Safely extracts an 11-character YouTube video ID from standard watch,
 * share (youtu.be), embed, shorts, or raw ID inputs.
 */
export function extractYouTubeVideoId(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  if (VIDEO_ID_REGEX.test(trimmed)) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.replace(/^www\./, "").toLowerCase();

    if (host === "youtu.be") {
      const id = parsed.pathname.split("/").filter(Boolean)[0] ?? "";
      return VIDEO_ID_REGEX.test(id) ? id : null;
    }

    if (host === "youtube.com" || host === "m.youtube.com" || host === "youtube-nocookie.com") {
      if (parsed.pathname === "/watch") {
        const id = parsed.searchParams.get("v") ?? "";
        return VIDEO_ID_REGEX.test(id) ? id : null;
      }

      const parts = parsed.pathname.split("/").filter(Boolean);
      if (
        (parts[0] === "embed" || parts[0] === "shorts" || parts[0] === "live") &&
        parts[1] &&
        VIDEO_ID_REGEX.test(parts[1])
      ) {
        return parts[1];
      }
    }
  } catch {
    return null;
  }

  return null;
}

export const createRoomSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, "Room title must be at least 2 characters.")
    .max(80, "Room title must be 80 characters or fewer."),
  description: z.string().trim().max(400).optional().default(""),
  category: z.string().trim().max(32).optional().default("Watch Party"),
  visibility: z.enum(["public", "private", "invite_only"]),
  capacity: z.coerce.number().int().min(2).max(100).default(100),
  youtubeInput: z.string().trim().optional().default(""),
});

export const playbackCommandSchema = z.object({
  roomId: z.string().uuid(),
  status: z.enum(["idle", "playing", "paused"]),
  positionSeconds: z.number().min(0).max(86_400),
  playbackRate: z.number().min(0.25).max(2).default(1),
  youtubeVideoId: z
    .string()
    .regex(VIDEO_ID_REGEX, "Invalid YouTube video ID.")
    .nullable()
    .optional(),
});

export const roomMessageSchema = z.object({
  roomId: z.string().uuid(),
  body: z
    .string()
    .trim()
    .min(1, "Message cannot be empty.")
    .max(1000, "Message must be 1,000 characters or fewer."),
});
