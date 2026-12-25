import { z } from "zod";

export const usernameTargetSchema = z.object({
  username: z
    .string()
    .trim()
    .toLowerCase()
    .regex(
      /^[a-z0-9_]{3,24}$/,
      "Enter a valid username (3–24 lowercase letters, numbers, or underscores)."
    ),
});

export const uuidTargetSchema = z.object({
  targetId: z.string().uuid("Invalid identifier."),
});

export function canonicalPair(a: string, b: string): [string, string] {
  return a < b ? [a, b] : [b, a];
}
