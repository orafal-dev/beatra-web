import Image from "next/image";
import type { Track } from "@/lib/mock-data";
import { PlayerControls } from "@/components/player/player-controls";

type NowPlayingProps = {
  track: Track;
  serverName?: string;
  voiceChannel?: string;
};

export const NowPlaying = ({
  track,
  serverName = "Late Night Loops",
  voiceChannel = "chill-vibes",
}: NowPlayingProps) => {
  return (
    <section
      aria-labelledby="now-playing-heading"
      className="rounded-xl bg-surface-container border border-outline-variant overflow-hidden"
    >
      <div className="grid lg:grid-cols-[280px_1fr] gap-0">
        <div className="relative aspect-square lg:aspect-auto lg:min-h-[280px] bg-surface-container-high">
          <Image
            src={track.coverUrl}
            alt={`${track.title} album artwork`}
            fill
            priority
            className="object-cover"
            sizes="(max-width: 1024px) 100vw, 280px"
          />
        </div>

        <div className="flex flex-col justify-between p-5 lg:p-7 gap-6">
          <div>
            <p className="text-label-sm uppercase tracking-wider text-outline mb-2">
              Now playing · {serverName} / #{voiceChannel}
            </p>
            <h2 id="now-playing-heading" className="text-headline-md lg:text-headline-lg">
              {track.title}
            </h2>
            <p className="text-body-lg text-on-surface-variant mt-1">
              {track.artist}
              <span className="text-outline"> · {track.album}</span>
            </p>
            {track.requestedBy ? (
              <p className="mt-3 text-label-sm text-outline">
                Requested by{" "}
                <span className="font-mono text-mono-sm text-foreground bg-surface-container-high border border-outline-variant rounded-sm px-2 py-0.5">
                  @{track.requestedBy}
                </span>
              </p>
            ) : null}
          </div>

          <PlayerControls durationSeconds={track.durationSeconds} />
        </div>
      </div>
    </section>
  );
};
