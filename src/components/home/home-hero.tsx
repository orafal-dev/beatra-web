"use client";

import Link from "next/link";
import { Headphones, Server } from "lucide-react";
import { useSelectedGuild } from "@/components/guild/selected-guild-provider";
import { Button } from "@/components/ui/button";
import type { Track } from "@/lib/player-types";
import { TrackCard } from "@/components/player/track-card";

type HomeHeroProps = {
  userName: string;
  musicbotConfigured: boolean;
  fallbackTracks: Track[];
};

export const HomeHero = ({
  userName,
  musicbotConfigured,
  fallbackTracks,
}: HomeHeroProps) => {
  const { selectedServer, guildId } = useSelectedGuild();

  return (
    <div className="space-y-12">
      <section className="rounded-xl bg-surface-container border border-outline-variant p-6 lg:p-10 overflow-hidden relative">
        <div className="relative z-10 max-w-2xl">
          <p className="text-label-sm uppercase tracking-wider text-outline mb-3">
            Welcome back, {userName}
          </p>
          <h1 className="text-[32px] leading-9 tracking-[-0.8px] font-bold lg:text-display-lg text-foreground">
            Grajek web player
          </h1>
          <p className="mt-4 text-body-lg text-on-surface-variant max-w-xl">
            Drive queues from the browser
            {selectedServer ? ` for ${selectedServer.name}` : ""}. Change the
            active server anytime from the sidebar.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button asChild className="rounded-full px-6">
              <Link href="/player">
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
            <Link href="/player">View player</Link>
          </Button>
        </div>
        {fallbackTracks.length === 0 ? (
          <p className="text-body-md text-on-surface-variant">
            {musicbotConfigured
              ? guildId
                ? "Nothing in the queue yet. Add a track from the web player."
                : "Pick a server in the sidebar to sync live tracks."
              : "Configure MUSICBOT_API_BASE_URL and MUSICBOT_API_SECRET to sync live tracks."}
          </p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {fallbackTracks.map((track) => (
              <TrackCard key={track.id} track={track} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
