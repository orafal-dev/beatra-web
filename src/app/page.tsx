import Link from "next/link";
import { Headphones, Server } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { TrackCard } from "@/components/player/track-card";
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
  let playerHref = "/dashboard";

  if (primary && isMusicbotConfigured()) {
    playerHref = `/player?guild=${primary.id}`;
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
      <div className="px-4 lg:px-8 pt-6 space-y-12">
        <section className="rounded-xl bg-surface-container border border-outline-variant p-6 lg:p-10 overflow-hidden relative">
          <div className="relative z-10 max-w-2xl">
            <p className="text-label-sm uppercase tracking-wider text-outline mb-3">
              Welcome back, {session.user.name}
            </p>
            <h1 className="text-[32px] leading-9 tracking-[-0.8px] font-bold lg:text-display-lg text-foreground">
              Grajek web player
            </h1>
            <p className="mt-4 text-body-lg text-on-surface-variant max-w-xl">
              Drive queues from the browser and manage guilds that share the
              bot.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button asChild className="rounded-full px-6">
                <Link href={playerHref}>
                  <Headphones className="size-4" aria-hidden="true" />
                  Open the player
                </Link>
              </Button>
              <Button
                asChild
                variant="secondary"
                className="rounded-full px-6 border border-outline-variant"
              >
                <Link href="/dashboard">
                  <Server className="size-4" aria-hidden="true" />
                  Your Servers
                </Link>
              </Button>
            </div>
            <div className="mt-6 flex flex-wrap gap-2">
              {["/play", "/skip", "/queue", "/lyrics"].map((cmd) => (
                <code
                  key={cmd}
                  className="font-mono text-mono-sm text-foreground bg-surface-container-high px-2.5 py-1 rounded-sm border border-outline-variant"
                >
                  {cmd}
                </code>
              ))}
            </div>
          </div>
        </section>

        <section aria-labelledby="recent-heading" className="space-y-5">
          <div className="flex items-center justify-between">
            <h2 id="recent-heading" className="text-headline-md">
              Recently in voice
            </h2>
            <Button asChild variant="ghost" className="rounded-full text-on-surface-variant">
              <Link href={playerHref}>View player</Link>
            </Button>
          </div>
          {recentTracks.length === 0 ? (
            <p className="text-body-md text-on-surface-variant">
              {isMusicbotConfigured()
                ? "Nothing in the queue yet. Start playback with /play in Discord."
                : "Configure MUSICBOT_API_BASE_URL and MUSICBOT_API_SECRET to sync live tracks."}
            </p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6 gap-4">
              {recentTracks.map((track) => (
                <TrackCard key={track.id} track={track} />
              ))}
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
}
