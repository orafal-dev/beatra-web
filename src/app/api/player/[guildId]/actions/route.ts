import { NextResponse } from "next/server";
import { userCanAccessGuild } from "@/lib/guild-access";
import { isLocalOpenPlayer, localOpenUser } from "@/lib/local-open";
import { isMusicbotConfigured, postGuildPlayerAction } from "@/lib/musicbot";
import type { PlayerActionBody } from "@/lib/player-types";
import {
  isAllowedSession,
  readSession,
  resolveDiscordId,
} from "@/lib/session";

type RouteContext = {
  params: Promise<{ guildId: string }>;
};

const ACTIONS = new Set([
  "togglePause",
  "pause",
  "resume",
  "skip",
  "previous",
  "stop",
  "shuffle",
  "loop",
  "autoplay",
  "volume",
  "seek",
  "remove",
  "jump",
  "clear",
  "play",
  "join",
]);

export async function POST(request: Request, context: RouteContext) {
  const session = await readSession();
  if (
    !isLocalOpenPlayer() &&
    (!session || !(await isAllowedSession(session)))
  ) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const discordUserId = isLocalOpenPlayer()
    ? localOpenUser().discordId
    : session
      ? await resolveDiscordId(session)
      : "";
  if (!discordUserId) {
    return NextResponse.json(
      { ok: false, error: "Discord account not linked" },
      { status: 403 },
    );
  }

  const { guildId } = await context.params;
  if (!/^\d{17,20}$/.test(guildId)) {
    return NextResponse.json({ ok: false, error: "Invalid guild id" }, { status: 400 });
  }

  if (!isMusicbotConfigured()) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "MusicBot API is not configured. Set MUSICBOT_API_BASE_URL and MUSICBOT_API_SECRET.",
      },
      { status: 503 },
    );
  }

  const access = await userCanAccessGuild(guildId);
  if (!access.allowed) {
    return NextResponse.json(
      { ok: false, error: access.error || "Forbidden" },
      { status: 403 },
    );
  }

  let body: PlayerActionBody;
  try {
    body = (await request.json()) as PlayerActionBody;
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON" }, { status: 400 });
  }

  if (!body?.action || !ACTIONS.has(body.action)) {
    return NextResponse.json({ ok: false, error: "Unknown action" }, { status: 400 });
  }

  const result = await postGuildPlayerAction(guildId, discordUserId, body);
  if (!result.ok) {
    return NextResponse.json(
      { ok: false, error: result.error },
      { status: result.status },
    );
  }

  return NextResponse.json({
    ok: result.data.ok,
    message: result.data.message,
    state: result.data.state,
  });
}
