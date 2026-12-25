import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { getLiveKitServerConfig } from "@/lib/livekit/env";

/**
 * Lightweight health check for uptime monitors and deployment verification.
 * Never exposes secrets, tokens, or user data.
 */
export async function GET() {
  return NextResponse.json({
    status: "ok",
    timestamp: new Date().toISOString(),
    services: {
      supabaseConfigured: isSupabaseConfigured(),
      livekitConfigured: getLiveKitServerConfig() !== null,
    },
  });
}
