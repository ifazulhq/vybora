import { NextResponse } from "next/server";
import { getLiveKitServerConfig } from "@/lib/livekit/env";

/**
 * Returns whether LiveKit SFU credentials are configured server-side.
 * Never returns API keys, secrets, or tokens.
 */
export async function GET() {
  const config = getLiveKitServerConfig();
  if (!config) {
    return NextResponse.json({
      configured: false,
      message:
        "Add LIVEKIT_URL, LIVEKIT_API_KEY, and LIVEKIT_API_SECRET to .env.local to enable LiveKit Cloud Build or self-hosted SFU media.",
    });
  }

  let host = "configured";
  try {
    host = new URL(config.url).host;
  } catch {
    host = "configured";
  }

  return NextResponse.json({
    configured: true,
    host,
    isLiveKitCloud: host.endsWith(".livekit.cloud"),
  });
}
