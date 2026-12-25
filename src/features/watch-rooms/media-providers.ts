export type MediaProvider = "youtube" | "vimeo" | "twitch_channel" | "twitch_vod";

export interface ParsedMediaSource {
  provider: MediaProvider;
  id: string;
  label: string;
}

const YT_ID = /^[A-Za-z0-9_-]{11}$/;
const VIMEO_ID = /^\d{6,12}$/;
const TWITCH_CHANNEL = /^[a-zA-Z0-9_]{3,25}$/;
const TWITCH_VOD = /^\d{6,14}$/;

/**
 * Safely parses official, embeddable URLs for YouTube, Vimeo, and Twitch.
 * Never downloads, proxies, or bypasses provider/DRM restrictions.
 */
export function parseMediaProviderUrl(input: string): ParsedMediaSource | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  if (YT_ID.test(trimmed)) {
    return { provider: "youtube", id: trimmed, label: "YouTube" };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }

  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    return null;
  }

  const host = parsed.hostname.replace(/^www\./, "").toLowerCase();
  const parts = parsed.pathname.split("/").filter(Boolean);

  // YouTube
  if (host === "youtu.be") {
    const id = parts[0] ?? "";
    return YT_ID.test(id)
      ? { provider: "youtube", id, label: "YouTube" }
      : null;
  }
  if (
    host === "youtube.com" ||
    host === "m.youtube.com" ||
    host === "youtube-nocookie.com"
  ) {
    if (parsed.pathname === "/watch") {
      const id = parsed.searchParams.get("v") ?? "";
      return YT_ID.test(id)
        ? { provider: "youtube", id, label: "YouTube" }
        : null;
    }
    if (
      (parts[0] === "embed" || parts[0] === "shorts" || parts[0] === "live") &&
      parts[1] &&
      YT_ID.test(parts[1])
    ) {
      return { provider: "youtube", id: parts[1], label: "YouTube" };
    }
    return null;
  }

  // Vimeo
  if (host === "vimeo.com") {
    const id = parts[0] ?? "";
    return VIMEO_ID.test(id)
      ? { provider: "vimeo", id, label: "Vimeo" }
      : null;
  }
  if (host === "player.vimeo.com" && parts[0] === "video" && parts[1]) {
    return VIMEO_ID.test(parts[1])
      ? { provider: "vimeo", id: parts[1], label: "Vimeo" }
      : null;
  }

  // Twitch (channel or VOD)
  if (host === "twitch.tv" || host === "m.twitch.tv") {
    if (parts[0] === "videos" && parts[1] && TWITCH_VOD.test(parts[1])) {
      return { provider: "twitch_vod", id: parts[1], label: "Twitch VOD" };
    }
    if (parts.length === 1 && parts[0] && TWITCH_CHANNEL.test(parts[0])) {
      const reserved = new Set([
        "directory",
        "downloads",
        "jobs",
        "p",
        "search",
        "settings",
        "subscriptions",
        "turbo",
        "wallet",
      ]);
      if (reserved.has(parts[0].toLowerCase())) return null;
      return {
        provider: "twitch_channel",
        id: parts[0].toLowerCase(),
        label: "Twitch Live",
      };
    }
  }

  return null;
}

export function buildOfficialEmbedUrl(
  source: ParsedMediaSource,
  parentHostname: string
): string {
  switch (source.provider) {
    case "youtube":
      return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(source.id)}?rel=0`;
    case "vimeo":
      return `https://player.vimeo.com/video/${encodeURIComponent(source.id)}?dnt=1`;
    case "twitch_channel":
      return `https://player.twitch.tv/?channel=${encodeURIComponent(source.id)}&parent=${encodeURIComponent(parentHostname)}`;
    case "twitch_vod":
      return `https://player.twitch.tv/?video=${encodeURIComponent(source.id)}&parent=${encodeURIComponent(parentHostname)}`;
  }
}
