import { z } from "zod";

export const createWatchlistSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, "Title must be at least 2 characters.")
    .max(80, "Title must be 80 characters or fewer."),
  description: z.string().trim().max(300).optional().default(""),
  visibility: z.enum(["public", "private"]).default("private"),
});

export const addWatchlistItemSchema = z.object({
  watchlistId: z.string().uuid(),
  title: z
    .string()
    .trim()
    .min(1, "Enter a title for this video.")
    .max(100, "Title must be 100 characters or fewer."),
  youtubeInput: z.string().trim().min(1, "Paste a YouTube URL or video ID."),
});
