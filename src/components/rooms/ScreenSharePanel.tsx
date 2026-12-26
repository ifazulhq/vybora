"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  ConnectionQuality,
  ConnectionState,
  Room,
  RoomEvent,
  Track,
  type RemoteTrack,
} from "livekit-client";
import {
  AlertTriangle,
  Loader2,
  MonitorOff,
  MonitorUp,
  Wifi,
  WifiOff,
} from "lucide-react";
import { useAmbientSound } from "@/hooks/useAmbientSound";

type QualityPreset = "480p15" | "720p30" | "1080p30";

const PRESETS: Record<
  QualityPreset,
  { label: string; width: number; height: number; frameRate: number }
> = {
  "480p15": { label: "480p · 15fps (Low)", width: 854, height: 480, frameRate: 15 },
  "720p30": { label: "720p · 30fps (Balanced)", width: 1280, height: 720, frameRate: 30 },
  "1080p30": { label: "1080p · 30fps (High)", width: 1920, height: 1080, frameRate: 30 },
};

interface ScreenSharePanelProps {
  roomId: string;
  canPublishScreen: boolean;
}

export function ScreenSharePanel({
  roomId,
  canPublishScreen,
}: ScreenSharePanelProps) {
  const { setMediaAudioActive } = useAmbientSound();
  const videoRef = useRef<HTMLVideoElement>(null);
  const audioContainerRef = useRef<HTMLDivElement>(null);
  const roomRef = useRef<Room | null>(null);

  const [connState, setConnState] = useState<
    "idle" | "connecting" | "connected" | "reconnecting" | "error"
  >("idle");
  const [error, setError] = useState<string | null>(null);
  const [isUnconfigured, setIsUnconfigured] = useState(false);
  const [isSharing, setIsSharing] = useState(false);
  const [hasRemoteShare, setHasRemoteShare] = useState(false);
  const [hasRemoteAudio, setHasRemoteAudio] = useState(false);
  const [qualityLabel, setQualityLabel] = useState<string>("—");
  const [preset, setPreset] = useState<QualityPreset>("720p30");
  const [shareAudio, setShareAudio] = useState(true);

  const disconnectRoom = useCallback(async () => {
    if (roomRef.current) {
      await roomRef.current.disconnect();
      roomRef.current = null;
    }
    setIsSharing(false);
    setHasRemoteShare(false);
    setHasRemoteAudio(false);
    if (audioContainerRef.current) {
      audioContainerRef.current.innerHTML = "";
    }
    setConnState("idle");
    setQualityLabel("—");
  }, []);

  useEffect(() => {
    setMediaAudioActive("screen-share-audio", hasRemoteAudio);
    return () => {
      setMediaAudioActive("screen-share-audio", false);
    };
  }, [hasRemoteAudio, setMediaAudioActive]);

  useEffect(() => {
    return () => {
      void disconnectRoom();
    };
  }, [disconnectRoom]);

  const connectToSfu = useCallback(async () => {
    setError(null);
    setIsUnconfigured(false);
    setConnState("connecting");

    try {
      const res = await fetch("/api/livekit/token", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ roomId }),
      });

      const data = (await res.json()) as {
        token?: string;
        url?: string;
        error?: string;
        code?: string;
      };

      if (!res.ok || !data.token || !data.url) {
        if (data.code === "LIVEKIT_UNCONFIGURED") {
          setIsUnconfigured(true);
        }
        setError(data.error ?? "Unable to connect to the media server.");
        setConnState("error");
        return null;
      }

      const lkRoom = new Room({
        adaptiveStream: true,
        dynacast: true,
        videoCaptureDefaults: {
          resolution: {
            width: PRESETS[preset].width,
            height: PRESETS[preset].height,
            frameRate: PRESETS[preset].frameRate,
          },
        },
      });

      lkRoom.on(RoomEvent.ConnectionStateChanged, (state) => {
        if (state === ConnectionState.Connected) setConnState("connected");
        else if (state === ConnectionState.Reconnecting) setConnState("reconnecting");
        else if (state === ConnectionState.Disconnected) {
          setConnState("idle");
          setIsSharing(false);
          setHasRemoteShare(false);
          setHasRemoteAudio(false);
        }
      });

      lkRoom.on(RoomEvent.ConnectionQualityChanged, (quality) => {
        if (quality === ConnectionQuality.Excellent) setQualityLabel("Excellent");
        else if (quality === ConnectionQuality.Good) setQualityLabel("Good");
        else if (quality === ConnectionQuality.Poor) setQualityLabel("Poor");
        else if (quality === ConnectionQuality.Lost) setQualityLabel("Lost");
      });

      lkRoom.on(RoomEvent.TrackSubscribed, (track: RemoteTrack) => {
        if (track.source === Track.Source.ScreenShare && videoRef.current) {
          track.attach(videoRef.current);
          setHasRemoteShare(true);
        }
        if (
          track.source === Track.Source.ScreenShareAudio &&
          audioContainerRef.current
        ) {
          const el = track.attach();
          el.dataset.trackSid = track.sid ?? "";
          audioContainerRef.current.appendChild(el);
          setHasRemoteAudio(true);
        }
      });

      lkRoom.on(RoomEvent.TrackUnsubscribed, (track: RemoteTrack) => {
        if (track.source === Track.Source.ScreenShare) {
          track.detach();
          setHasRemoteShare(false);
        }
        if (track.source === Track.Source.ScreenShareAudio) {
          track.detach().forEach((el) => el.remove());
          setHasRemoteAudio(
            Boolean(audioContainerRef.current?.childElementCount)
          );
        }
      });

      lkRoom.on(RoomEvent.LocalTrackUnpublished, (pub) => {
        if (pub.source === Track.Source.ScreenShare) {
          setIsSharing(false);
        }
      });

      await lkRoom.connect(data.url, data.token, { autoSubscribe: true });
      roomRef.current = lkRoom;
      setConnState("connected");
      return lkRoom;
    } catch {
      setError("Failed to establish a WebRTC connection to LiveKit SFU.");
      setConnState("error");
      return null;
    }
  }, [preset, roomId]);

  const handleStartShare = async () => {
    setError(null);
    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices?.getDisplayMedia
    ) {
      setError(
        "Screen sharing is not supported in this browser. Try a current desktop Chromium, Firefox, or Safari browser."
      );
      return;
    }

    const lkRoom = roomRef.current ?? (await connectToSfu());
    if (!lkRoom) return;

    try {
      const cfg = PRESETS[preset];
      await lkRoom.localParticipant.setScreenShareEnabled(true, {
        audio: shareAudio,
        resolution: {
          width: cfg.width,
          height: cfg.height,
          frameRate: cfg.frameRate,
        },
      });
      setIsSharing(true);

      const pub = lkRoom.localParticipant.getTrackPublication(
        Track.Source.ScreenShare
      );
      if (pub?.videoTrack && videoRef.current) {
        pub.videoTrack.attach(videoRef.current);
      }
    } catch (err) {
      const message =
        err instanceof Error && err.name === "NotAllowedError"
          ? "Screen-share permission was denied or cancelled."
          : "Could not start screen sharing. Check browser/OS screen recording permissions.";
      setError(message);
      setIsSharing(false);
    }
  };

  const handleStopShare = async () => {
    const lkRoom = roomRef.current;
    if (!lkRoom) return;
    try {
      await lkRoom.localParticipant.setScreenShareEnabled(false);
    } finally {
      setIsSharing(false);
    }
  };

  return (
    <div className="space-y-3">
      {/* Hidden sink for remote screen-share tab/system audio */}
      <div ref={audioContainerRef} className="hidden" aria-hidden="true" />
      {/* Screen-share viewport */}
      <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-cyan/35 bg-void cyan-edge">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted={isSharing}
          className={`h-full w-full object-contain bg-void ${
            isSharing || hasRemoteShare ? "block" : "hidden"
          }`}
        />

        {!isSharing && !hasRemoteShare ? (
          <div className="flex h-full flex-col items-center justify-center p-6 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-cyan/35 bg-cyan/10 text-cyan">
              <MonitorUp className="h-5 w-5" aria-hidden="true" />
            </div>
            <p className="mt-3 font-mono text-xs uppercase tracking-widest text-cyan">
              WebRTC SFU Screen Share
            </p>
            <h2 className="mt-2 font-display text-xl font-semibold text-ice">
              {connState === "connected"
                ? "Waiting for a screen share"
                : "Connect to start or watch screen share"}
            </h2>
            <p className="mt-1.5 max-w-md text-xs leading-relaxed text-soft">
              Browser capture begins only after your explicit click and uses the
              native tab/window/screen picker. Quality adapts to network
              conditions.
            </p>
          </div>
        ) : null}

        {isSharing ? (
          <div className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-danger/50 bg-void/85 px-3 py-1 font-mono text-[11px] font-medium text-danger backdrop-blur-xs">
            <span className="h-2 w-2 rounded-full bg-danger animate-pulse" />
            SHARING LIVE
          </div>
        ) : null}
      </div>

      {/* Controls bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border-subtle bg-space px-4 py-2.5">
        <div className="flex items-center gap-2 font-mono text-[11px]">
          {connState === "connected" ? (
            <Wifi className="h-3.5 w-3.5 text-success" aria-hidden="true" />
          ) : (
            <WifiOff className="h-3.5 w-3.5 text-soft" aria-hidden="true" />
          )}
          <span className="text-ice uppercase">
            SFU: {connState}
          </span>
          {connState === "connected" ? (
            <>
              <span className="text-soft">·</span>
              <span className="text-cyan">Quality: {qualityLabel}</span>
            </>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {connState !== "connected" && connState !== "connecting" ? (
            <button
              type="button"
              onClick={() => void connectToSfu()}
              className="rounded-lg border border-cyan/45 bg-cyan/15 px-3 py-1.5 text-xs font-medium text-cyan hover:bg-cyan/25"
            >
              Connect to room media
            </button>
          ) : null}

          {connState === "connecting" ? (
            <span className="inline-flex items-center gap-1.5 text-xs text-soft">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-cyan" />
              Connecting…
            </span>
          ) : null}

          {canPublishScreen ? (
            isSharing ? (
              <button
                type="button"
                onClick={() => void handleStopShare()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-danger/50 bg-danger/20 px-3 py-1.5 text-xs font-medium text-ice hover:bg-danger/30"
              >
                <MonitorOff className="h-3.5 w-3.5" aria-hidden="true" />
                Stop sharing
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void handleStartShare()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-purple/60 bg-purple px-3 py-1.5 text-xs font-medium text-ice hover:bg-[#a063ff]"
              >
                <MonitorUp className="h-3.5 w-3.5" aria-hidden="true" />
                Share screen
              </button>
            )
          ) : null}

          {connState === "connected" ? (
            <button
              type="button"
              onClick={() => void disconnectRoom()}
              className="rounded-lg border border-border-subtle bg-void px-3 py-1.5 text-xs text-soft hover:text-ice"
            >
              Disconnect
            </button>
          ) : null}
        </div>
      </div>

      {/* Host/co-host adaptive capture settings */}
      {canPublishScreen && !isSharing ? (
        <div className="flex flex-wrap items-center gap-4 rounded-xl border border-border-subtle bg-space/70 px-4 py-2.5 text-xs">
          <label className="flex items-center gap-2 text-soft">
            <span>Capture profile</span>
            <select
              value={preset}
              onChange={(e) => setPreset(e.target.value as QualityPreset)}
              className="rounded-md border border-border-subtle bg-void px-2 py-1 font-mono text-xs text-ice focus:border-cyan focus:outline-none"
            >
              {Object.entries(PRESETS).map(([key, spec]) => (
                <option key={key} value={key}>
                  {spec.label}
                </option>
              ))}
            </select>
          </label>
          <label className="flex items-center gap-2 text-soft cursor-pointer">
            <input
              type="checkbox"
              checked={shareAudio}
              onChange={(e) => setShareAudio(e.target.checked)}
              className="h-3.5 w-3.5 accent-cyan"
            />
            <span>Share tab/system audio (where browser supports)</span>
          </label>
        </div>
      ) : null}

      {error ? (
        <div
          role="alert"
          className={`flex items-start gap-2.5 rounded-xl border p-3 text-xs leading-relaxed ${
            isUnconfigured
              ? "border-warning/40 bg-warning/10 text-ice"
              : "border-danger/40 bg-danger/10 text-ice"
          }`}
        >
          <AlertTriangle
            className={`mt-0.5 h-4 w-4 shrink-0 ${
              isUnconfigured ? "text-warning" : "text-danger"
            }`}
            aria-hidden="true"
          />
          <span>{error}</span>
        </div>
      ) : null}
    </div>
  );
}
