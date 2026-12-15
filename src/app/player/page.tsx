import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import { NowPlaying } from "@/components/player/now-playing";
import { QueueList } from "@/components/player/queue-list";
import { TrackCard } from "@/components/player/track-card";
import { auth } from "@/lib/auth";
import { nowPlaying, queue, recentTracks } from "@/lib/mock-data";

export default async function PlayerPage() {
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session) {
    redirect("/login?callbackUrl=/player");
  }

  return (
    <AppShell user={session.user} title="Web Player">
      <div className="px-4 lg:px-8 pt-6 space-y-8">
        <div className="grid xl:grid-cols-[1fr_340px] gap-6 items-start">
          <NowPlaying track={nowPlaying} />
          <QueueList tracks={queue} />
        </div>

        <section id="library" aria-labelledby="library-heading" className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 id="library-heading" className="text-headline-md">
              Recently played
            </h2>
            <span className="text-label-sm text-outline">Demo catalog</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {recentTracks.map((track) => (
              <TrackCard key={track.id} track={track} />
            ))}
          </div>
        </section>

        <p className="text-body-md text-on-surface-variant max-w-2xl">
          Playback controls here are UI-ready. Wire them to your MusicBot
          backend (queue snapshot / actions API) when the bot exposes a relay
          endpoint for guild state.
        </p>
      </div>
    </AppShell>
  );
}
