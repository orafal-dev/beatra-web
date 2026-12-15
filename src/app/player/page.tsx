import Link from "next/link";
import { AppShell } from "@/components/layout/app-shell";
import { PlayerShell } from "@/components/player/player-shell";
import { Button } from "@/components/ui/button";
import { userCanAccessGuild } from "@/lib/guild-access";
import { listConnectedServers } from "@/lib/discord-guilds";
import {
  fetchGuildPlayerState,
  isMusicbotConfigured,
} from "@/lib/musicbot";
import { requireAllowedSession } from "@/lib/session";

type PlayerPageProps = {
  searchParams: Promise<{ guild?: string }>;
};

export default async function PlayerPage({ searchParams }: PlayerPageProps) {
  const session = await requireAllowedSession("/player");
  const params = await searchParams;
  const guildId = params.guild?.trim() || "";

  if (!guildId) {
    const { servers } = await listConnectedServers();
    const first = servers[0];
    return (
      <AppShell user={session.user} title="Web Player">
        <div className="px-4 lg:px-8 pt-6">
          <div className="rounded-xl border border-outline-variant bg-surface-container p-8 space-y-4 max-w-xl">
            <h2 className="text-headline-md">Pick a server</h2>
            <p className="text-body-md text-on-surface-variant">
              Open the player from Your Servers, or jump into the first
              connected guild.
            </p>
            <div className="flex flex-wrap gap-2">
              <Button asChild className="rounded-full">
                <Link href="/dashboard">Your Servers</Link>
              </Button>
              {first ? (
                <Button asChild variant="secondary" className="rounded-full">
                  <Link href={`/player?guild=${first.id}`}>
                    Open {first.name}
                  </Link>
                </Button>
              ) : null}
            </div>
          </div>
        </div>
      </AppShell>
    );
  }

  if (!/^\d{17,20}$/.test(guildId)) {
    return (
      <AppShell user={session.user} title="Web Player">
        <div className="px-4 lg:px-8 pt-6">
          <p className="text-body-md text-on-surface-variant">Invalid server id.</p>
        </div>
      </AppShell>
    );
  }

  let initialState = null;
  let initialError: string | null = null;

  if (!isMusicbotConfigured()) {
    initialError =
      "MusicBot API is not configured. Set MUSICBOT_API_BASE_URL and MUSICBOT_API_SECRET in .env.local.";
  } else {
    const access = await userCanAccessGuild(guildId);
    if (!access.allowed) {
      initialError = access.error;
    } else {
      const result = await fetchGuildPlayerState(guildId);
      if (result.ok) initialState = result.data;
      else initialError = result.error;
    }
  }

  return (
    <AppShell user={session.user} title="Web Player">
      <div className="px-4 lg:px-8 pt-6 space-y-4">
        <PlayerShell
          guildId={guildId}
          initialState={initialState}
          initialError={initialError}
        />
      </div>
    </AppShell>
  );
}
