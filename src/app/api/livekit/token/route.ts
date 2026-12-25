import { NextResponse, type NextRequest } from "next/server";
import { AccessToken } from "livekit-server-sdk";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { checkRateLimit } from "@/lib/rate-limit";
import { getLiveKitRoomName, getLiveKitServerConfig } from "@/lib/livekit/env";

const tokenRequestSchema = z
  .object({
    roomId: z.string().uuid("Invalid room identifier.").optional(),
    channelId: z.string().uuid("Invalid channel identifier.").optional(),
    mode: z.enum(["screen", "voice"]).optional().default("screen"),
  })
  .refine(
    (d) => Boolean(d.roomId) !== Boolean(d.channelId),
    "Provide either roomId or channelId."
  );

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

  let lkRoomName = "";
  let roleLabel = "viewer";
  let canPublish = false;

  if (parsed.data.roomId) {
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

    roleLabel = participant.role;
    lkRoomName =
      parsed.data.mode === "voice"
        ? `vybora-voice-${parsed.data.roomId}`
        : getLiveKitRoomName(parsed.data.roomId);
    // In voice/video mode any participant can opt in to mic/cam; screen-share stays host/co-host only
    canPublish =
      parsed.data.mode === "voice" ||
      participant.role === "host" ||
      participant.role === "co_host";
  } else if (parsed.data.channelId) {
    const { data: canAccess } = await supabase.rpc("can_access_channel", {
      p_channel_id: parsed.data.channelId,
      p_user_id: user.id,
    });

    if (!canAccess) {
      return NextResponse.json(
        { error: "You do not have access to this community voice channel." },
        { status: 403 }
      );
    }

    lkRoomName = `vybora-ch-${parsed.data.channelId}`;
    roleLabel = "member";
    canPublish = true;
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("display_name, username")
    .eq("id", user.id)
    .maybeSingle();

  const token = new AccessToken(livekit.apiKey, livekit.apiSecret, {
    identity: user.id,
    name: profile?.display_name || profile?.username || "Explorer",
    ttl: "15m",
  });

  token.addGrant({
    room: lkRoomName,
    roomJoin: true,
    canSubscribe: true,
    canPublish,
    canPublishData: true,
  });

  const jwt = await token.toJwt();

  return NextResponse.json({
    token: jwt,
    url: livekit.url,
    role: roleLabel,
    canPublish,
    expiresInSeconds: 900,
  });
}
