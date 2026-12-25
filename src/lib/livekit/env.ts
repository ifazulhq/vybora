export interface LiveKitServerConfig {
  url: string;
  apiKey: string;
  apiSecret: string;
}

const PLACEHOLDER_MARKERS = [
  "your-livekit-instance",
  "your-livekit-api-key",
  "your-server-only-livekit-api-secret",
];

/**
 * Reads server-only LiveKit SFU credentials.
 * Never call this from client components or expose apiSecret to browsers.
 */
export function getLiveKitServerConfig(): LiveKitServerConfig | null {
  const url = process.env.LIVEKIT_URL?.trim();
  const apiKey = process.env.LIVEKIT_API_KEY?.trim();
  const apiSecret = process.env.LIVEKIT_API_SECRET?.trim();

  if (!url || !apiKey || !apiSecret) return null;
  if (
    PLACEHOLDER_MARKERS.some(
      (marker) =>
        url.includes(marker) ||
        apiKey.includes(marker) ||
        apiSecret.includes(marker)
    )
  ) {
    return null;
  }

  return { url, apiKey, apiSecret };
}

export function getLiveKitRoomName(roomId: string): string {
  return `vybora-${roomId}`;
}
