import { AppShell } from "@/components/layout/app-shell";
import { HomeHero } from "@/components/home/home-hero";
import { listConnectedServers } from "@/lib/discord-guilds";
import {
  fetchGuildPlayerState,
  isMusicbotConfigured,
} from "@/lib/musicbot";
import type { Track } from "@/lib/player-types";
import { requireAllowedSession } from "@/lib/session";

export default async function HomePage() {
  const session = await requireAllowedSession("/");
  const { servers } = await listConnectedServers();
  const primary = servers[0];

  let recentTracks: Track[] = [];
  const musicbotConfigured = isMusicbotConfigured();

  if (primary && musicbotConfigured) {
    const result = await fetchGuildPlayerState(primary.id);
    if (result.ok) {
      const { nowPlaying, queue, previous } = result.data;
      recentTracks = [
        ...(nowPlaying ? [nowPlaying] : []),
        ...queue.slice(0, 4),
        ...previous.slice(0, 4),
      ].filter(
        (track, index, all) =>
          all.findIndex((item) => item.id === track.id) === index,
      );
    }
  }

  return (
    <AppShell user={session.user}>
      <div className="px-4 lg:px-8 pt-6">
        <HomeHero
          userName={session.user.name || "there"}
          musicbotConfigured={musicbotConfigured}
          fallbackTracks={recentTracks}
        />
      </div>
    </AppShell>
  );
}
