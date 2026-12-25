import { z } from "zod";

export const sendMessageSchema = z
  .object({
    channelId: z.string().uuid().optional(),
    conversationId: z.string().uuid().optional(),
    body: z
      .string()
      .trim()
      .min(1, "Message cannot be empty.")
      .max(2000, "Message must be 2,000 characters or fewer."),
    replyToId: z.string().uuid().optional(),
  })
  .refine(
    (data) => Boolean(data.channelId) !== Boolean(data.conversationId),
    "Specify either a channel or a conversation."
  );

export const editMessageSchema = z.object({
  messageId: z.string().uuid(),
  body: z
    .string()
    .trim()
    .min(1, "Message cannot be empty.")
    .max(2000, "Message must be 2,000 characters or fewer."),
});

export const startConversationSchema = z.object({
  usernames: z
    .string()
    .trim()
    .min(1, "Enter at least one username."),
  title: z.string().trim().max(60).optional().default(""),
});

export const ALLOWED_EMOJIS = ["👍", "🔥", "💜", "😂", "👀"] as const;
