"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { AlertCircle, ExternalLink, Film } from "lucide-react";
import { useAmbientSound } from "@/hooks/useAmbientSound";
import {
  buildOfficialEmbedUrl,
  parseMediaProviderUrl,
  type ParsedMediaSource,
} from "@/features/watch-rooms/media-providers";

const noopSubscribe = () => () => {};

function getHostnameSnapshot(): string {
  return window.location.hostname || "localhost";
}

export function OfficialEmbedPlayer() {
  const { enabled: ambientEnabled, setMediaAudioActive } = useAmbientSound();
  const parentHostname = useSyncExternalStore(
    noopSubscribe,
    getHostnameSnapshot,
    () => "localhost"
  );

  const [input, setInput] = useState("");
  const [source, setSource] = useState<ParsedMediaSource | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleLoad = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseMediaProviderUrl(input);
    if (!parsed) {
      setError(
        "Paste a supported official URL from Vimeo (vimeo.com/ID), Twitch (twitch.tv/channel or twitch.tv/videos/ID), or YouTube."
      );
      return;
    }
    setError(null);
    setSource(parsed);
  };

  const embedUrl = source
    ? buildOfficialEmbedUrl(source, parentHostname)
    : null;

  // Cross-origin Vimeo/Twitch embeds don't expose mute state synchronously,
  // so automatically pause ambient music while an embed video is loaded.
  useEffect(() => {
    setMediaAudioActive("official-embed", Boolean(embedUrl));
    return () => {
      setMediaAudioActive("official-embed", false);
    };
  }, [embedUrl, setMediaAudioActive]);

  return (
    <div className="space-y-3">
      <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-purple/40 bg-void portal-glow">
        {embedUrl && source ? (
          <iframe
            key={embedUrl}
            src={embedUrl}
            title={`Official ${source.label} embed`}
            className="h-full w-full border-0"
            allow="autoplay; fullscreen; picture-in-picture"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center p-6 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-purple/40 bg-purple/15 text-purple">
              <Film className="h-5 w-5" aria-hidden="true" />
            </div>
            <p className="mt-3 font-mono text-xs uppercase tracking-widest text-purple">
              Official Embed Providers
            </p>
            <h2 className="mt-2 font-display text-xl font-semibold text-ice">
              Vimeo &amp; Twitch (official embeds)
            </h2>
            <p className="mt-1.5 max-w-md text-xs leading-relaxed text-soft">
              Paste a Vimeo video URL or Twitch channel/VOD link below. Media
              plays directly from the official provider inside your browser —
              never downloaded, proxied, or re-streamed.
            </p>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border-subtle bg-space px-4 py-2 font-mono text-[11px]">
        <span className="inline-flex items-center gap-2 text-ice">
          <span
            className={`h-2 w-2 rounded-full ${source ? "bg-success" : "bg-soft"}`}
          />
          {source
            ? `OFFICIAL ${source.label.toUpperCase()} EMBED`
            : "PROVIDER EMBED MODE"}
        </span>
        <span className="inline-flex items-center gap-1 text-soft">
          <ExternalLink className="h-3 w-3" aria-hidden="true" />
          {source && ambientEnabled
            ? "Ambient music auto-muted for embed · Clear to resume"
            : "Local provider controls · respects DRM & embed permissions"}
        </span>
      </div>

      <form onSubmit={handleLoad} className="flex flex-col gap-2 sm:flex-row">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="https://vimeo.com/76979871 or https://www.twitch.tv/channel"
          className="flex-1 rounded-xl border border-border-subtle bg-space px-4 py-2 text-sm text-ice placeholder:text-soft/60 focus:border-cyan focus:outline-none"
        />
        <button
          type="submit"
          className="rounded-xl border border-purple/60 bg-purple px-4 py-2 text-sm font-medium text-ice hover:bg-[#a063ff]"
        >
          Load embed
        </button>
        {source ? (
          <button
            type="button"
            onClick={() => {
              setSource(null);
              setInput("");
            }}
            className="rounded-xl border border-border-subtle bg-obsidian px-4 py-2 text-sm text-soft hover:text-ice"
          >
            Clear
          </button>
        ) : null}
      </form>

      {error ? (
        <p
          role="alert"
          className="flex items-center gap-1.5 text-xs text-danger"
        >
          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          {error}
        </p>
      ) : null}
    </div>
  );
}
