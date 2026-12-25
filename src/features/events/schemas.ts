import { z } from "zod";

export const createEventSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, "Event title must be at least 2 characters.")
    .max(100, "Event title must be 100 characters or fewer."),
  description: z.string().trim().max(500).optional().default(""),
  category: z.string().trim().max(32).optional().default("Watch Party"),
  visibility: z.enum(["public", "private"]).default("public"),
  startsAt: z.string().min(1, "Choose a start date and time."),
});

export const rsvpSchema = z.object({
  eventId: z.string().uuid(),
  status: z.enum(["going", "interested", "remove"]),
});
