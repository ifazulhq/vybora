import { z } from "zod";

export const profileUpdateSchema = z.object({
  username: z
    .string()
    .trim()
    .toLowerCase()
    .regex(
      /^[a-z0-9_]{3,24}$/,
      "Username must be 3–24 characters using only lowercase letters, numbers, and underscores."
    ),
  displayName: z
    .string()
    .trim()
    .min(2, "Display name must be at least 2 characters.")
    .max(50, "Display name must be 50 characters or fewer."),
  bio: z
    .string()
    .trim()
    .max(280, "Bio must be 280 characters or fewer.")
    .optional()
    .default(""),
  status: z.enum(["online", "idle", "dnd", "offline"]),
  profileVisibility: z.enum(["public", "friends", "private"]),
  activityVisibility: z.enum(["public", "friends", "hidden"]),
  presenceVisible: z.boolean(),
  avatarUrl: z
    .string()
    .trim()
    .max(500, "Avatar URL is too long.")
    .optional()
    .nullable(),
});

export const preferencesUpdateSchema = z.object({
  reducedMotion: z.boolean(),
  ambientSoundEnabled: z.boolean(),
  ambientSoundVolume: z.number().min(0).max(1),
  notificationsEnabled: z.boolean(),
});
