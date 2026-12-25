import { NextResponse, type NextRequest } from "next/server";
import { AccessToken } from "livekit-server-sdk";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { checkRateLimit } from "@/lib/rate-limit";
import { getLiveKitRoomName, getLiveKitServerConfig } from "@/lib/livekit/env";

const tokenRequestSchema = z.object({
  roomId: z.string().uuid("Invalid room identifier."),
});

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = tokenRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid request." },
      { status: 400 }
    );
  }

  const livekit = getLiveKitServerConfig();
  if (!livekit) {
    return NextResponse.json(
      {
        error:
          "LiveKit SFU is not configured yet. Add LIVEKIT_URL, LIVEKIT_API_KEY, and LIVEKIT_API_SECRET to .env.local.",
        code: "LIVEKIT_UNCONFIGURED",
      },
      { status: 503 }
    );
  }

  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Supabase is not configured." },
      { status: 503 }
    );
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const rl = checkRateLimit(`lk_token:${user.id}`, 12, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `Rate limit exceeded. Retry in ${rl.retryAfterSeconds}s.` },
      { status: 429 }
    );
  }

  // Enforce server-side room participation and role
  const { data: participant } = await supabase
    .from("room_participants")
    .select("role")
    .eq("room_id", parsed.data.roomId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (!participant) {
    return NextResponse.json(
      { error: "You must join this room before requesting a media token." },
      { status: 403 }
    );
  }

  const { data: room } = await supabase
    .from("watch_rooms")
    .select("status")
    .eq("id", parsed.data.roomId)
    .maybeSingle();

  if (!room || room.status !== "active") {
    return NextResponse.json(
      { error: "This watch room is no longer active." },
      { status: 410 }
    );
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("display_name, username")
    .eq("id", user.id)
    .maybeSingle();

  const canPublishScreen =
    participant.role === "host" || participant.role === "co_host";

  const token = new AccessToken(livekit.apiKey, livekit.apiSecret, {
    identity: user.id,
    name: profile?.display_name || profile?.username || "Explorer",
    ttl: "15m",
  });

  token.addGrant({
    room: getLiveKitRoomName(parsed.data.roomId),
    roomJoin: true,
    canSubscribe: true,
    canPublish: canPublishScreen,
    canPublishData: true,
  });

  const jwt = await token.toJwt();

  return NextResponse.json({
    token: jwt,
    url: livekit.url,
    role: participant.role,
    canPublishScreen,
    expiresInSeconds: 900,
  });
}
