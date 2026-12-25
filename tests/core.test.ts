import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { extractYouTubeVideoId } from "../src/features/watch-rooms/schemas.ts";
import {
  buildOfficialEmbedUrl,
  parseMediaProviderUrl,
} from "../src/features/watch-rooms/media-providers.ts";
import { sanitizeNextPath } from "../src/features/auth/schemas.ts";
import { canonicalPair } from "../src/features/social/schemas.ts";
import { checkRateLimit } from "../src/lib/rate-limit.ts";
import {
  shouldDomMediaMuteAmbient,
  shouldMuteAmbientForMedia,
  shouldYouTubeMuteAmbient,
} from "../src/lib/ambient-music-policy.ts";

describe("extractYouTubeVideoId", () => {
  it("extracts raw 11-character video IDs", () => {
    assert.equal(extractYouTubeVideoId("dQw4w9WgXcQ"), "dQw4w9WgXcQ");
  });

  it("extracts IDs from watch, youtu.be, embed, shorts, and live URLs", () => {
    assert.equal(
      extractYouTubeVideoId("https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=42s"),
      "dQw4w9WgXcQ"
    );
    assert.equal(
      extractYouTubeVideoId("https://youtu.be/dQw4w9WgXcQ?si=abc"),
      "dQw4w9WgXcQ"
    );
    assert.equal(
      extractYouTubeVideoId("https://www.youtube.com/embed/dQw4w9WgXcQ"),
      "dQw4w9WgXcQ"
    );
    assert.equal(
      extractYouTubeVideoId("https://youtube.com/shorts/dQw4w9WgXcQ"),
      "dQw4w9WgXcQ"
    );
    assert.equal(
      extractYouTubeVideoId("https://www.youtube.com/live/dQw4w9WgXcQ"),
      "dQw4w9WgXcQ"
    );
  });

  it("rejects non-YouTube URLs, malformed IDs, and empty strings", () => {
    assert.equal(extractYouTubeVideoId(""), null);
    assert.equal(extractYouTubeVideoId("not-an-id"), null);
    assert.equal(extractYouTubeVideoId("https://evil.com/watch?v=dQw4w9WgXcQ"), null);
    assert.equal(extractYouTubeVideoId("javascript:alert(1)"), null);
  });
});

describe("sanitizeNextPath (open-redirect protection)", () => {
  it("allows safe relative paths including query strings", () => {
    assert.equal(sanitizeNextPath("/dashboard"), "/dashboard");
    assert.equal(
      sanitizeNextPath("/rooms/123?invite=abc123"),
      "/rooms/123?invite=abc123"
    );
  });

  it("falls back to /dashboard for external or protocol-relative URLs", () => {
    assert.equal(sanitizeNextPath("//evil.com"), "/dashboard");
    assert.equal(sanitizeNextPath("https://evil.com/phish"), "/dashboard");
    assert.equal(sanitizeNextPath(""), "/dashboard");
    assert.equal(sanitizeNextPath(undefined), "/dashboard");
  });
});

describe("canonicalPair", () => {
  it("returns consistent lexicographic ordering for symmetric friendships", () => {
    assert.deepEqual(canonicalPair("user-b", "user-a"), ["user-a", "user-b"]);
    assert.deepEqual(canonicalPair("user-a", "user-b"), ["user-a", "user-b"]);
  });
});

describe("checkRateLimit", () => {
  it("allows requests within limit and blocks once exceeded", () => {
    const key = `test-rl-${Date.now()}`;
    assert.equal(checkRateLimit(key, 2, 10_000).allowed, true);
    assert.equal(checkRateLimit(key, 2, 10_000).allowed, true);
    const blocked = checkRateLimit(key, 2, 10_000);
    assert.equal(blocked.allowed, false);
    assert.ok(blocked.retryAfterSeconds >= 1);
  });
});

describe("parseMediaProviderUrl & buildOfficialEmbedUrl", () => {
  it("parses Vimeo URLs into official dnt embed URLs", () => {
    const parsed = parseMediaProviderUrl("https://vimeo.com/76979871");
    assert.deepEqual(parsed, { provider: "vimeo", id: "76979871", label: "Vimeo" });
    assert.equal(
      buildOfficialEmbedUrl(parsed!, "localhost"),
      "https://player.vimeo.com/video/76979871?dnt=1"
    );
  });

  it("parses Twitch channels and VODs with required parent hostname", () => {
    const ch = parseMediaProviderUrl("https://www.twitch.tv/VyboraLive");
    assert.deepEqual(ch, {
      provider: "twitch_channel",
      id: "vyboralive",
      label: "Twitch Live",
    });
    assert.equal(
      buildOfficialEmbedUrl(ch!, "vybora.app"),
      "https://player.twitch.tv/?channel=vyboralive&parent=vybora.app"
    );

    const vod = parseMediaProviderUrl("https://www.twitch.tv/videos/1234567890");
    assert.deepEqual(vod, {
      provider: "twitch_vod",
      id: "1234567890",
      label: "Twitch VOD",
    });
  });

  it("rejects reserved Twitch routes and unsupported/unsafe URLs", () => {
    assert.equal(parseMediaProviderUrl("https://www.twitch.tv/settings"), null);
    assert.equal(parseMediaProviderUrl("https://pirate-stream.example/watch"), null);
    assert.equal(parseMediaProviderUrl("javascript:alert(1)"), null);
  });
});

describe("ambient-music-policy (auto-mute for video audio)", () => {
  it("mutes ambient music only when sound is enabled and media audio is active", () => {
    assert.equal(shouldMuteAmbientForMedia(false, 0), false);
    assert.equal(shouldMuteAmbientForMedia(false, 2), false);
    assert.equal(shouldMuteAmbientForMedia(true, 0), false);
    assert.equal(shouldMuteAmbientForMedia(true, 1), true);
  });

  it("mutes ambient music only when YouTube video is playing with audible sound", () => {
    assert.equal(shouldYouTubeMuteAmbient(1, false, 80), true);
    assert.equal(shouldYouTubeMuteAmbient(1, true, 80), false);
    assert.equal(shouldYouTubeMuteAmbient(1, false, 0), false);
    assert.equal(shouldYouTubeMuteAmbient(2, false, 80), false); // paused
    assert.equal(shouldYouTubeMuteAmbient(0, false, 80), false); // ended
    assert.equal(shouldYouTubeMuteAmbient(null, false, 100), false);
  });

  it("ignores muted/paused videos and silent webcam streams without audio tracks", () => {
    assert.equal(
      shouldDomMediaMuteAmbient({
        tagName: "VIDEO",
        paused: false,
        ended: false,
        muted: false,
        volume: 1,
        hasLiveAudioTrack: true,
      }),
      true
    );
    assert.equal(
      shouldDomMediaMuteAmbient({
        tagName: "VIDEO",
        paused: false,
        ended: false,
        muted: false,
        volume: 1,
        hasLiveAudioTrack: false,
      }),
      false
    );
    assert.equal(
      shouldDomMediaMuteAmbient({
        tagName: "VIDEO",
        paused: false,
        ended: false,
        muted: true,
        volume: 1,
        hasLiveAudioTrack: true,
      }),
      false
    );
    assert.equal(
      shouldDomMediaMuteAmbient({
        tagName: "AUDIO",
        paused: false,
        ended: false,
        muted: false,
        volume: 0.5,
        hasLiveAudioTrack: true,
      }),
      true
    );
    assert.equal(
      shouldDomMediaMuteAmbient({
        tagName: "AUDIO",
        paused: true,
        ended: false,
        muted: false,
        volume: 1,
        hasLiveAudioTrack: true,
      }),
      false
    );
  });
});
