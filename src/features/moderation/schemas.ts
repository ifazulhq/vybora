import { z } from "zod";

export const createReportSchema = z.object({
  targetType: z.enum(["user", "message", "community", "room"]),
  targetId: z.string().trim().min(1).max(128),
  reason: z.enum([
    "spam",
    "harassment",
    "unsafe_content",
    "impersonation",
    "other",
  ]),
  details: z.string().trim().max(1000).optional().default(""),
});
