import { NextResponse } from "next/server";
import { userCanAccessGuild } from "@/lib/guild-access";
import { isLocalOpenPlayer } from "@/lib/local-open";
import { fetchGuildPlayerState, isMusicbotConfigured } from "@/lib/musicbot";
import { isAllowedSession, readSession } from "@/lib/session";

type RouteContext = {
  params: Promise<{ guildId: string }>;
};

export async function GET(_request: Request, context: RouteContext) {
  const session = await readSession();
  if (
    !isLocalOpenPlayer() &&
    (!session || !(await isAllowedSession(session)))
  ) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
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

  const result = await fetchGuildPlayerState(guildId);
  if (!result.ok) {
    return NextResponse.json(
      { ok: false, error: result.error },
      { status: result.status },
    );
  }

  return NextResponse.json({ ok: true, state: result.data });
}
