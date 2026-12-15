import { NextResponse } from "next/server";
import { listConnectedServers } from "@/lib/discord-guilds";
import { isLocalOpenPlayer } from "@/lib/local-open";
import { isAllowedSession, readSession } from "@/lib/session";

export async function GET() {
  const session = await readSession();
  if (
    !isLocalOpenPlayer() &&
    (!session || !(await isAllowedSession(session)))
  ) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const { servers, error, needsGuildsReauth } = await listConnectedServers();
  return NextResponse.json({
    ok: true,
    servers,
    error,
    needsGuildsReauth,
  });
}
