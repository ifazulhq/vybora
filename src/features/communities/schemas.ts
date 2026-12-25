import { z } from "zod";

export const createCommunitySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Community name must be at least 2 characters.")
    .max(60, "Community name must be 60 characters or fewer."),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(
      /^[a-z0-9-]{3,40}$/,
      "Slug must be 3–40 lowercase letters, numbers, or hyphens."
    ),
  description: z
    .string()
    .trim()
    .max(400, "Description must be 400 characters or fewer.")
    .optional()
    .default(""),
  visibility: z.enum(["public", "private", "invite_only"]),
});

export const createChannelSchema = z.object({
  communityId: z.string().uuid(),
  name: z
    .string()
    .trim()
    .toLowerCase()
    .regex(
      /^[a-z0-9-]{2,32}$/,
      "Channel name must be 2–32 lowercase letters, numbers, or hyphens."
    ),
  type: z.enum(["text", "voice", "watch"]),
  description: z.string().trim().max(200).optional().default(""),
});

export const updateRoleSchema = z.object({
  communityId: z.string().uuid(),
  userId: z.string().uuid(),
  role: z.enum(["admin", "moderator", "member"]),
});
