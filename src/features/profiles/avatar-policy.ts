import { CATALOG_AVATAR_PATHS } from "../../config/avatars.ts";

export const ALLOWED_AVATAR_MIME_TYPES = [
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
] as const;

export type AllowedAvatarMime = (typeof ALLOWED_AVATAR_MIME_TYPES)[number];

export const MAX_AVATAR_BYTES = 2 * 1024 * 1024; // 2 MB

const MIME_EXT_MAP: Record<AllowedAvatarMime, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/gif": "gif",
};

export function extensionForAvatarMime(mime: AllowedAvatarMime): string {
  return MIME_EXT_MAP[mime];
}

/**
 * Inspect real magic bytes so disguised HTML/SVG files cannot bypass MIME checks.
 */
export function detectImageMimeFromBytes(
  bytes: Uint8Array
): AllowedAvatarMime | null {
  if (bytes.length < 12) return null;

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return "image/png";
  }

  // JPEG: FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return "image/jpeg";
  }

  // GIF: "GIF87a" or "GIF89a"
  if (
    bytes[0] === 0x47 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x38 &&
    (bytes[4] === 0x37 || bytes[4] === 0x39) &&
    bytes[5] === 0x61
  ) {
    return "image/gif";
  }

  // WebP: "RIFF"...."WEBP"
  if (
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return "image/webp";
  }

  return null;
}

/**
 * Only allow exact built-in catalog avatars or HTTPS Supabase Storage public avatar URLs.
 */
export function isSafeAvatarUrl(
  rawUrl: string | null | undefined,
  supabaseUrl?: string
): boolean {
  if (!rawUrl || rawUrl.trim() === "") return true;
  const trimmed = rawUrl.trim();
  if (trimmed.length > 500) return false;
  if (CATALOG_AVATAR_PATHS.has(trimmed)) return true;

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:") return false;
    if (!parsed.pathname.startsWith("/storage/v1/object/public/avatars/")) {
      return false;
    }
    if (parsed.pathname.includes("..")) return false;

    if (supabaseUrl) {
      const expected = new URL(supabaseUrl);
      if (parsed.hostname === expected.hostname) return true;
    }
    return parsed.hostname.endsWith(".supabase.co");
  } catch {
    return false;
  }
}

/**
 * Extract the bucket-relative object path for safe cleanup when replacing a user's avatar.
 */
export function extractOwnAvatarStoragePath(
  rawUrl: string | null | undefined,
  userId: string
): string | null {
  if (!rawUrl) return null;
  const marker = "/storage/v1/object/public/avatars/";
  try {
    const parsed = new URL(rawUrl);
    if (!parsed.pathname.startsWith(marker)) return null;
    const objectPath = decodeURIComponent(parsed.pathname.slice(marker.length));
    if (
      !objectPath.startsWith(`${userId}/`) ||
      objectPath.includes("..")
    ) {
      return null;
    }
    return objectPath;
  } catch {
    return null;
  }
}
