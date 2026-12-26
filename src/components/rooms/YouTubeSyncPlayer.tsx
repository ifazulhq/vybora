"use client";

import { useEffect, useRef, useState } from "react";
import { AlertTriangle, Pause, Play, RefreshCw, RotateCcw } from "lucide-react";
import { extractYouTubeVideoId } from "@/features/watch-rooms/schemas";
import { useAmbientSound } from "@/hooks/useAmbientSound";
import { shouldYouTubeMuteAmbient } from "@/lib/ambient-music-policy";
import type { RoomPlaybackStateRow } from "@/types/database";

interface YTPlayerInstance {
  destroy: () => void;
  getCurrentTime: () => number;
  getPlayerState: () => number;
  getVolume?: () => number;
  isMuted?: () => boolean;
  loadVideoById: (videoId: string, startSeconds?: number) => void;
  cueVideoById: (videoId: string, startSeconds?: number) => void;
  playVideo: () => void;
  pauseVideo: () => void;
  seekTo: (seconds: number, allowSeekAhead: boolean) => void;
  setPlaybackRate: (rate: number) => void;
}

interface YTGlobal {
  Player: new (
    element: HTMLElement | string,
    options: {
      videoId?: string;
      playerVars?: Record<string, string | number>;
      events?: {
        onReady?: () => void;
        onStateChange?: (event: { data: number }) => void;
        onError?: (event: { data: number }) => void;
      };
    }
  ) => YTPlayerInstance;
  PlayerState: {
    PLAYING: number;
    PAUSED: number;
    BUFFERING: number;
    ENDED: number;
  };
}

declare global {
  interface Window {
    YT?: YTGlobal;
    onYouTubeIframeAPIReady?: () => void;
  }
}

const YOUTUBE_ERROR_MESSAGES: Record<number, string> = {
  2: "The video ID appears invalid.",
  5: "This video cannot be played in the embedded HTML5 player.",
  100: "This video was removed or marked private on YouTube.",
  101: "The video owner has disabled embedding on other websites.",
  150: "The video owner has disabled embedding on other websites (or it is restricted).",
};

const DRIFT_THRESHOLD_SECONDS = 2.5;

function loadYouTubeApi(): Promise<YTGlobal> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("Client only"));
  }
  if (window.YT?.Player) {
    return Promise.resolve(window.YT);
  }

  return new Promise((resolve) => {
    const existing = document.getElementById("vybora-yt-iframe-api");
    const prevCallback = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      prevCallback?.();
      if (window.YT?.Player) {
        resolve(window.YT);
      }
    };

    if (!existing) {
      const script = document.createElement("script");
      script.id = "vybora-yt-iframe-api";
      script.src = "https://www.youtube.com/iframe_api";
      script.async = true;
      document.head.appendChild(script);
    }
  });
}

function expectedPosition(state: RoomPlaybackStateRow): number {
  if (state.status !== "playing") {
    return Math.max(0, state.position_seconds);
  }
  const updatedMs = new Date(state.updated_at).getTime();
  const elapsedSec = Math.max(0, (Date.now() - updatedMs) / 1000);
  return Math.max(0, state.position_seconds + elapsedSec * state.playback_rate);
}

interface YouTubeSyncPlayerProps {
  playback: RoomPlaybackStateRow;
  canControl: boolean;
  onCommand: (payload: {
    status: "idle" | "playing" | "paused";
    positionSeconds: number;
    playbackRate?: number;
    youtubeVideoId?: string | null;
  }) => Promise<void>;
}

export function YouTubeSyncPlayer({
  playback,
  canControl,
  onCommand,
}: YouTubeSyncPlayerProps) {
  const { setMediaAudioActive } = useAmbientSound();
  const containerRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<YTPlayerInstance | null>(null);
  const loadedVideoIdRef = useRef<string | null>(null);
  const ytStateRef = useRef<number | null>(null);

  const [ready, setReady] = useState(false);
  const [embedError, setEmbedError] = useState<string | null>(null);
  const [isResyncing, setIsResyncing] = useState(false);
  const [videoInput, setVideoInput] = useState("");
  const [inputError, setInputError] = useState<string | null>(null);
  const syncLabel: "SYNCED" | "RESYNCING" | "IDLE" = !playback.youtube_video_id
    ? "IDLE"
    : isResyncing
      ? "RESYNCING"
      : "SYNCED";

  // Initialize official YouTube IFrame Player once
  useEffect(() => {
    let active = true;
    const node = containerRef.current;
    if (!node) return;

    void loadYouTubeApi().then((YT) => {
      if (!active || !containerRef.current) return;
      playerRef.current = new YT.Player(containerRef.current, {
        videoId: playback.youtube_video_id ?? undefined,
        playerVars: {
          autoplay: 0,
          controls: canControl ? 1 : 0,
          rel: 0,
          modestbranding: 1,
          playsinline: 1,
          origin: window.location.origin,
        },
        events: {
          onReady: () => {
            if (!active) return;
            loadedVideoIdRef.current = playback.youtube_video_id;
            setReady(true);
          },
          onStateChange: (event) => {
            if (!active) return;
            ytStateRef.current = event.data;
            try {
              const muted = playerRef.current?.isMuted?.() ?? false;
              const vol = playerRef.current?.getVolume?.() ?? 100;
              setMediaAudioActive(
                "youtube-sync",
                shouldYouTubeMuteAmbient(event.data, muted, vol)
              );
            } catch {
              setMediaAudioActive("youtube-sync", event.data === 1);
            }
          },
          onError: (event) => {
            if (!active) return;
            setEmbedError(
              YOUTUBE_ERROR_MESSAGES[event.data] ??
                `YouTube player error (code ${event.data}).`
            );
          },
        },
      });
    });

    return () => {
      active = false;
      setMediaAudioActive("youtube-sync", false);
      ytStateRef.current = null;
      playerRef.current?.destroy();
      playerRef.current = null;
      loadedVideoIdRef.current = null;
    };
    // Initialize player instance once per mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Poll YouTube mute/volume while playing so toggling video mute instantly restores/ducks music
  useEffect(() => {
    if (!ready) return;
    const check = () => {
      const player = playerRef.current;
      if (!player) return;
      try {
        const state = ytStateRef.current ?? player.getPlayerState?.() ?? null;
        const muted = player.isMuted?.() ?? false;
        const vol = player.getVolume?.() ?? 100;
        setMediaAudioActive(
          "youtube-sync",
          shouldYouTubeMuteAmbient(state, muted, vol)
        );
      } catch {
        // Ignore transient API readiness errors
      }
    };

    const interval = window.setInterval(check, 350);
    return () => {
      window.clearInterval(interval);
      setMediaAudioActive("youtube-sync", false);
    };
  }, [ready, setMediaAudioActive]);

  // Reconcile authoritative room playback state whenever it updates
  useEffect(() => {
    const player = playerRef.current;
    if (!ready || !player) return;

    const targetVideoId = playback.youtube_video_id;
    const targetTime = expectedPosition(playback);

    if (!targetVideoId) {
      return;
    }

    if (loadedVideoIdRef.current !== targetVideoId) {
      loadedVideoIdRef.current = targetVideoId;
      if (playback.status === "playing") {
        player.loadVideoById(targetVideoId, targetTime);
      } else {
        player.cueVideoById(targetVideoId, targetTime);
      }
      return;
    }

    try {
      player.setPlaybackRate(playback.playback_rate);
      const current = player.getCurrentTime();
      const drift = Math.abs(current - targetTime);

      if (drift > DRIFT_THRESHOLD_SECONDS) {
        player.seekTo(targetTime, true);
        window.setTimeout(() => setIsResyncing(true), 0);
        window.setTimeout(() => setIsResyncing(false), 800);
      }

      if (playback.status === "playing") {
        player.playVideo();
      } else if (playback.status === "paused") {
        player.pauseVideo();
      }
    } catch {
      // Ignore transient player API readiness races
    }
  }, [playback, ready]);

  const handleLoadVideo = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = extractYouTubeVideoId(videoInput);
    if (!id) {
      setInputError("Paste a valid YouTube URL or 11-character video ID.");
      return;
    }
    setInputError(null);
    setEmbedError(null);
    await onCommand({
      status: "paused",
      positionSeconds: 0,
      youtubeVideoId: id,
    });
    setVideoInput("");
  };

  const handlePlayPause = async (target: "playing" | "paused") => {
    const currentTime = playerRef.current?.getCurrentTime?.() ?? expectedPosition(playback);
    await onCommand({
      status: target,
      positionSeconds: Math.max(0, currentTime),
      youtubeVideoId: playback.youtube_video_id,
    });
  };

  const handleResync = () => {
    const player = playerRef.current;
    if (!player || !playback.youtube_video_id) return;
    setIsResyncing(true);
    player.seekTo(expectedPosition(playback), true);
    if (playback.status === "playing") player.playVideo();
    else player.pauseVideo();
    window.setTimeout(() => setIsResyncing(false), 600);
  };

  return (
    <div className="space-y-3">
      {/* Player surface */}
      <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-border-strong bg-void portal-glow">
        <div ref={containerRef} className="h-full w-full" />

        {!playback.youtube_video_id ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-void/95 p-6 text-center">
            <p className="font-mono text-xs uppercase tracking-widest text-purple">
              Embedded YouTube Sync
            </p>
            <h2 className="mt-2 font-display text-xl font-semibold text-ice">
              No video loaded yet
            </h2>
            <p className="mt-1.5 max-w-md text-sm text-soft">
              {canControl
                ? "Paste a YouTube link below to start watching together."
                : "Waiting for the host or co-host to load a video."}
            </p>
          </div>
        ) : null}

        {embedError ? (
          <div
            role="alert"
            className="absolute inset-0 flex flex-col items-center justify-center bg-void/95 p-6 text-center"
          >
            <AlertTriangle className="h-8 w-8 text-warning" aria-hidden="true" />
            <h3 className="mt-3 font-display text-lg font-semibold text-ice">
              Video cannot be embedded
            </h3>
            <p className="mt-1.5 max-w-md text-sm text-soft">{embedError}</p>
            <p className="mt-3 font-mono text-[11px] text-soft/80">
              VYBORA uses the official YouTube IFrame API and respects embed permissions.
            </p>
          </div>
        ) : null}
      </div>

      {/* Sync bar & host controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border-subtle bg-space px-4 py-2.5">
        <div className="flex items-center gap-2.5 font-mono text-[11px]">
          <span
            className={`h-2 w-2 rounded-full ${
              syncLabel === "SYNCED"
                ? "bg-success"
                : syncLabel === "RESYNCING"
                  ? "bg-warning animate-pulse"
                  : "bg-soft"
            }`}
          />
          <span className="text-ice">EMBEDDED YOUTUBE SYNC</span>
          <span className="text-soft">·</span>
          <span className="text-cyan">
            {syncLabel} (v{playback.version})
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleResync}
            disabled={!playback.youtube_video_id}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border-strong bg-obsidian px-3 py-1.5 text-xs text-soft hover:text-ice disabled:opacity-50"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            Resync
          </button>

          {canControl ? (
            <>
              <button
                type="button"
                onClick={() => void handlePlayPause("playing")}
                disabled={!playback.youtube_video_id}
                className="inline-flex items-center gap-1.5 rounded-lg border border-purple/50 bg-purple/25 px-3 py-1.5 text-xs font-medium text-ice hover:bg-purple/40 disabled:opacity-50"
              >
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                Play
              </button>
              <button
                type="button"
                onClick={() => void handlePlayPause("paused")}
                disabled={!playback.youtube_video_id}
                className="inline-flex items-center gap-1.5 rounded-lg border border-cyan/45 bg-cyan/15 px-3 py-1.5 text-xs font-medium text-cyan hover:bg-cyan/25 disabled:opacity-50"
              >
                <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                Pause
              </button>
              <button
                type="button"
                onClick={() =>
                  void onCommand({
                    status: playback.status === "idle" ? "paused" : playback.status,
                    positionSeconds: 0,
                    youtubeVideoId: playback.youtube_video_id,
                  })
                }
                disabled={!playback.youtube_video_id}
                className="inline-flex items-center gap-1.5 rounded-lg border border-border-subtle bg-void px-3 py-1.5 text-xs text-soft hover:text-ice disabled:opacity-50"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Restart
              </button>
            </>
          ) : null}
        </div>
      </div>

      {/* Host/co-host URL loader */}
      {canControl ? (
        <form onSubmit={(e) => void handleLoadVideo(e)} className="flex flex-col gap-2 sm:flex-row">
          <input
            type="text"
            value={videoInput}
            onChange={(e) => setVideoInput(e.target.value)}
            placeholder="Paste YouTube URL or 11-character video ID…"
            className="flex-1 rounded-xl border border-border-subtle bg-space px-4 py-2 text-sm text-ice placeholder:text-soft/60 focus:border-cyan focus:outline-none"
          />
          <button
            type="submit"
            className="rounded-xl border border-purple/60 bg-purple px-4 py-2 text-sm font-medium text-ice hover:bg-[#a063ff]"
          >
            Load video
          </button>
        </form>
      ) : null}
      {inputError ? <p className="text-xs text-danger">{inputError}</p> : null}
    </div>
  );
}
