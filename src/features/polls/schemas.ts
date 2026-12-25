import { z } from "zod";

export const createPollSchema = z.object({
  roomId: z.string().uuid(),
  question: z
    .string()
    .trim()
    .min(3, "Question must be at least 3 characters.")
    .max(160, "Question must be 160 characters or fewer."),
  options: z
    .array(z.string().trim().min(1).max(60))
    .min(2, "Provide at least 2 options.")
    .max(5, "Maximum 5 options."),
});

export const votePollSchema = z.object({
  pollId: z.string().uuid(),
  optionIndex: z.coerce.number().int().min(0).max(4),
});
