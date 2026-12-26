"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  ConnectionState,
  Room,
  RoomEvent,
  Track,
  type RemoteParticipant,
  type RemoteTrackPublication,
} from "livekit-client";
import {
  AlertTriangle,
  Loader2,
  Mic,
  MicOff,
  PhoneCall,
  PhoneOff,
  ShieldCheck,
  Video,
  VideoOff,
} from "lucide-react";
import { StatusBadge } from "@/components/ui/StatePatterns";
import { useAmbientSound } from "@/hooks/useAmbientSound";

const MAX_VIDEO_SUBSCRIPTIONS = 6;

interface VoiceVideoLoungeProps {
  roomId?: string;
  channelId?: string;
  title?: string;
}

type ParticipantSummary = {
  identity: string;
  name: string;
  isLocal: boolean;
  isSpeaking: boolean;
  micEnabled: boolean;
  camEnabled: boolean;
};

function VideoTile({
  participant,
  isLocal,
  isSpeaking,
  trackAttachTarget,
}: {
  participant: ParticipantSummary;
  isLocal: boolean;
  isSpeaking: boolean;
  trackAttachTarget: (el: HTMLVideoElement | null) => void;
}) {
  return (
    <div
      className={`relative aspect-video overflow-hidden rounded-xl border bg-void transition-colors ${
        isSpeaking ? "border-cyan shadow-[0_0_0_1px_rgba(0,213,255,0.6)]" : "border-border-subtle"
      }`}
    >
      {participant.camEnabled ? (
        <video
          ref={trackAttachTarget}
          autoPlay
          playsInline
          muted={isLocal}
          className="h-full w-full object-cover"
        />
      ) : (
        <div className="flex h-full flex-col items-center justify-center gap-2 p-4">
          <div
            className={`flex h-12 w-12 items-center justify-center rounded-xl border font-display text-lg font-bold text-ice ${
              isSpeaking
                ? "border-cyan bg-cyan/20"
                : "border-purple/40 bg-purple/20"
            }`}
          >
            {participant.name.slice(0, 1).toUpperCase()}
          </div>
        </div>
      )}

      <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between gap-2">
        <span className="truncate rounded-md bg-void/80 px-2 py-0.5 font-mono text-[11px] text-ice backdrop-blur-xs">
          {participant.name}
          {isLocal ? " (you)" : ""}
        </span>
        <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-void/80 backdrop-blur-xs">
          {participant.micEnabled ? (
            <Mic className="h-3 w-3 text-success" />
          ) : (
            <MicOff className="h-3 w-3 text-danger" />
          )}
        </span>
      </div>
    </div>
  );
}

export function VoiceVideoLounge({
  roomId,
  channelId,
  title = "Voice & Video Lounge",
}: VoiceVideoLoungeProps) {
  const { setMediaAudioActive } = useAmbientSound();
  const roomRef = useRef<Room | null>(null);
  const audioContainerRef = useRef<HTMLDivElement>(null);

  const [connState, setConnState] = useState<
    "idle" | "connecting" | "connected" | "reconnecting" | "error"
  >("idle");
  const [error, setError] = useState<string | null>(null);
  const [isUnconfigured, setIsUnconfigured] = useState(false);

  const [micOn, setMicOn] = useState(false);
  const [camOn, setCamOn] = useState(false);
  const [participants, setParticipants] = useState<ParticipantSummary[]>([]);
  const [activeSpeakers, setActiveSpeakers] = useState<Set<string>>(new Set());

  // Device lists & diagnostics
  const [audioDevices, setAudioDevices] = useState<MediaDeviceInfo[]>([]);
  const [videoDevices, setVideoDevices] = useState<MediaDeviceInfo[]>([]);
  const [selectedMic, setSelectedMic] = useState<string>("");
  const [selectedCam, setSelectedCam] = useState<string>("");
  const [diagStatus, setDiagStatus] = useState<string | null>(null);

  // Mute ambient background music while connected to a live voice/video lounge
  useEffect(() => {
    setMediaAudioActive("voice-lounge", connState === "connected");
    return () => {
      setMediaAudioActive("voice-lounge", false);
    };
  }, [connState, setMediaAudioActive]);

  const syncParticipants = useCallback((lkRoom: Room, speakers?: Set<string>) => {
    const speakingIds = speakers ?? activeSpeakers;
    const local: ParticipantSummary = {
      identity: lkRoom.localParticipant.identity,
      name: lkRoom.localParticipant.name || "You",
      isLocal: true,
      isSpeaking: speakingIds.has(lkRoom.localParticipant.identity),
      micEnabled: lkRoom.localParticipant.isMicrophoneEnabled,
      camEnabled: lkRoom.localParticipant.isCameraEnabled,
    };

    const remotes: ParticipantSummary[] = Array.from(
      lkRoom.remoteParticipants.values()
    ).map((p) => ({
      identity: p.identity,
      name: p.name || "Participant",
      isLocal: false,
      isSpeaking: speakingIds.has(p.identity),
      micEnabled: p.isMicrophoneEnabled,
      camEnabled: p.isCameraEnabled,
    }));

    // Selective subscription cap: prioritize speaking participants when subscribing to camera tracks
    let subscribedCount = 0;
    const prioritized = [...lkRoom.remoteParticipants.values()].sort((a, b) => {
      const aSpeak = speakingIds.has(a.identity) ? 1 : 0;
      const bSpeak = speakingIds.has(b.identity) ? 1 : 0;
      return bSpeak - aSpeak;
    });

    prioritized.forEach((remote: RemoteParticipant) => {
      remote.videoTrackPublications.forEach((pub: RemoteTrackPublication) => {
        if (pub.source === Track.Source.Camera) {
          const shouldSub = subscribedCount < MAX_VIDEO_SUBSCRIPTIONS;
          pub.setSubscribed(shouldSub);
          if (shouldSub) subscribedCount += 1;
        }
      });
    });

    setParticipants([local, ...remotes]);
  }, [activeSpeakers]);

  const leaveLounge = useCallback(async () => {
    if (roomRef.current) {
      await roomRef.current.disconnect();
      roomRef.current = null;
    }
    setMicOn(false);
    setCamOn(false);
    setParticipants([]);
    setConnState("idle");
  }, []);

  useEffect(() => {
    return () => {
      void leaveLounge();
    };
  }, [leaveLounge]);

  const runDiagnostics = async () => {
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.enumerateDevices) {
      setDiagStatus("Media device APIs are unavailable in this browser.");
      return;
    }
    try {
      const list = await navigator.mediaDevices.enumerateDevices();
      const mics = list.filter((d) => d.kind === "audioinput");
      const cams = list.filter((d) => d.kind === "videoinput");
      setAudioDevices(mics);
      setVideoDevices(cams);
      if (mics[0] && !selectedMic) setSelectedMic(mics[0].deviceId);
      if (cams[0] && !selectedCam) setSelectedCam(cams[0].deviceId);
      setDiagStatus(
        `Detected ${mics.length} microphone(s) and ${cams.length} camera(s). Camera and mic stay off until you enable them.`
      );
    } catch {
      setDiagStatus("Could not inspect media devices. Check browser permissions.");
    }
  };

  const joinLounge = async () => {
    setError(null);
    setIsUnconfigured(false);
    setConnState("connecting");

    try {
      const payload = roomId
        ? { roomId, mode: "voice" as const }
        : { channelId, mode: "voice" as const };

      const res = await fetch("/api/livekit/token", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await res.json()) as {
        token?: string;
        url?: string;
        error?: string;
        code?: string;
      };

      if (!res.ok || !data.token || !data.url) {
        if (data.code === "LIVEKIT_UNCONFIGURED") setIsUnconfigured(true);
        setError(data.error ?? "Unable to connect to voice lounge.");
        setConnState("error");
        return;
      }

      const lkRoom = new Room({
        adaptiveStream: true,
        dynacast: true,
        audioCaptureDefaults: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });

      lkRoom.on(RoomEvent.ConnectionStateChanged, (state) => {
        if (state === ConnectionState.Connected) setConnState("connected");
        else if (state === ConnectionState.Reconnecting) setConnState("reconnecting");
        else if (state === ConnectionState.Disconnected) {
          setConnState("idle");
          setParticipants([]);
        }
      });

      lkRoom.on(RoomEvent.ActiveSpeakersChanged, (speakers) => {
        const nextSet = new Set(speakers.map((s) => s.identity));
        setActiveSpeakers(nextSet);
        syncParticipants(lkRoom, nextSet);
      });

      lkRoom.on(RoomEvent.TrackSubscribed, (track) => {
        if (track.kind === Track.Kind.Audio && audioContainerRef.current) {
          const el = track.attach();
          audioContainerRef.current.appendChild(el);
        }
        syncParticipants(lkRoom);
      });

      lkRoom.on(RoomEvent.TrackUnsubscribed, (track) => {
        track.detach().forEach((el) => el.remove());
        syncParticipants(lkRoom);
      });

      lkRoom.on(RoomEvent.ParticipantConnected, () => syncParticipants(lkRoom));
      lkRoom.on(RoomEvent.ParticipantDisconnected, () => syncParticipants(lkRoom));
      lkRoom.on(RoomEvent.TrackMuted, () => syncParticipants(lkRoom));
      lkRoom.on(RoomEvent.TrackUnmuted, () => syncParticipants(lkRoom));

      // Disable autoSubscribe for video control; audio subscribes cleanly
      await lkRoom.connect(data.url, data.token, { autoSubscribe: true });
      roomRef.current = lkRoom;
      setConnState("connected");
      syncParticipants(lkRoom);
      void runDiagnostics();
    } catch {
      setError("Could not connect to LiveKit voice/video lounge.");
      setConnState("error");
    }
  };

  const toggleMic = async () => {
    const lkRoom = roomRef.current;
    if (!lkRoom) return;
    try {
      const next = !micOn;
      await lkRoom.localParticipant.setMicrophoneEnabled(
        next,
        selectedMic ? { deviceId: selectedMic } : undefined
      );
      setMicOn(next);
      syncParticipants(lkRoom);
    } catch {
      setError("Microphone permission was denied or no mic was found.");
    }
  };

  const toggleCam = async () => {
    const lkRoom = roomRef.current;
    if (!lkRoom) return;
    try {
      const next = !camOn;
      await lkRoom.localParticipant.setCameraEnabled(
        next,
        selectedCam ? { deviceId: selectedCam } : undefined
      );
      setCamOn(next);
      syncParticipants(lkRoom);
    } catch {
      setError("Camera permission was denied or no camera was found.");
    }
  };

  const attachParticipantVideo = (identity: string, isLocal: boolean) => {
    return (el: HTMLVideoElement | null) => {
      const lkRoom = roomRef.current;
      if (!el || !lkRoom) return;
      const participant = isLocal
        ? lkRoom.localParticipant
        : lkRoom.remoteParticipants.get(identity);
      const pub = participant?.getTrackPublication(Track.Source.Camera);
      if (pub?.videoTrack) {
        pub.videoTrack.attach(el);
      }
    };
  };

  return (
    <div className="space-y-4 rounded-2xl border border-border-subtle bg-space p-5">
      <div ref={audioContainerRef} className="hidden" aria-hidden="true" />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="font-display text-lg font-semibold text-ice">{title}</h2>
            <StatusBadge tone={connState === "connected" ? "cyan" : "neutral"}>
              {connState.toUpperCase()}
            </StatusBadge>
          </div>
          <p className="mt-1 text-xs text-soft">
            Mic &amp; camera stay off until you enable them. Max{" "}
            {MAX_VIDEO_SUBSCRIPTIONS} simultaneous camera feeds subscribed (active speakers prioritized).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void runDiagnostics()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border-strong bg-obsidian px-3 py-1.5 text-xs text-soft hover:text-ice"
          >
            <ShieldCheck className="h-3.5 w-3.5 text-cyan" />
            Check devices
          </button>

          {connState !== "connected" && connState !== "connecting" ? (
            <button
              type="button"
              onClick={() => void joinLounge()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-cyan/45 bg-cyan/15 px-3.5 py-1.5 text-xs font-medium text-cyan hover:bg-cyan/25"
            >
              <PhoneCall className="h-3.5 w-3.5" />
              Join voice lounge
            </button>
          ) : null}

          {connState === "connecting" ? (
            <span className="inline-flex items-center gap-1.5 text-xs text-soft">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-cyan" />
              Joining…
            </span>
          ) : null}

          {connState === "connected" ? (
            <>
              <button
                type="button"
                onClick={() => void toggleMic()}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium ${
                  micOn
                    ? "border-success/50 bg-success/15 text-success"
                    : "border-border-strong bg-obsidian text-ice"
                }`}
              >
                {micOn ? <Mic className="h-3.5 w-3.5" /> : <MicOff className="h-3.5 w-3.5" />}
                {micOn ? "Mic on" : "Mic off"}
              </button>

              <button
                type="button"
                onClick={() => void toggleCam()}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium ${
                  camOn
                    ? "border-purple/50 bg-purple/25 text-ice"
                    : "border-border-strong bg-obsidian text-ice"
                }`}
              >
                {camOn ? <Video className="h-3.5 w-3.5" /> : <VideoOff className="h-3.5 w-3.5" />}
                {camOn ? "Cam on" : "Cam off"}
              </button>

              <button
                type="button"
                onClick={() => void leaveLounge()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-danger/45 bg-danger/15 px-3 py-1.5 text-xs font-medium text-danger hover:bg-danger/25"
              >
                <PhoneOff className="h-3.5 w-3.5" />
                Leave
              </button>
            </>
          ) : null}
        </div>
      </div>

      {/* Diagnostics & device selectors */}
      {diagStatus ? (
        <div className="rounded-xl border border-border-subtle bg-void/60 p-3 text-xs text-soft space-y-2">
          <p>{diagStatus}</p>
          {(audioDevices.length > 0 || videoDevices.length > 0) ? (
            <div className="flex flex-wrap gap-3">
              {audioDevices.length > 0 ? (
                <label className="flex items-center gap-2">
                  <span className="font-mono text-[10px] uppercase">Mic</span>
                  <select
                    value={selectedMic}
                    onChange={(e) => setSelectedMic(e.target.value)}
                    className="rounded border border-border-subtle bg-space px-2 py-1 text-xs text-ice"
                  >
                    {audioDevices.map((d, i) => (
                      <option key={d.deviceId || i} value={d.deviceId}>
                        {d.label || `Microphone ${i + 1}`}
                      </option>
                    ))}
                  </select>
                </label>
              ) : null}
              {videoDevices.length > 0 ? (
                <label className="flex items-center gap-2">
                  <span className="font-mono text-[10px] uppercase">Cam</span>
                  <select
                    value={selectedCam}
                    onChange={(e) => setSelectedCam(e.target.value)}
                    className="rounded border border-border-subtle bg-space px-2 py-1 text-xs text-ice"
                  >
                    {videoDevices.map((d, i) => (
                      <option key={d.deviceId || i} value={d.deviceId}>
                        {d.label || `Camera ${i + 1}`}
                      </option>
                    ))}
                  </select>
                </label>
              ) : null}
            </div>
          ) : null}
        </div>
      ) : null}

      {error ? (
        <div
          role="alert"
          className={`flex items-start gap-2 rounded-xl border p-3 text-xs ${
            isUnconfigured
              ? "border-warning/40 bg-warning/10 text-ice"
              : "border-danger/40 bg-danger/10 text-ice"
          }`}
        >
          <AlertTriangle
            className={`mt-0.5 h-4 w-4 shrink-0 ${
              isUnconfigured ? "text-warning" : "text-danger"
            }`}
          />
          <span>{error}</span>
        </div>
      ) : null}

      {/* Participant grid */}
      {connState === "connected" && participants.length > 0 ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {participants.map((p) => (
            <VideoTile
              key={p.identity}
              participant={p}
              isLocal={p.isLocal}
              isSpeaking={p.isSpeaking}
              trackAttachTarget={attachParticipantVideo(p.identity, p.isLocal)}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}
