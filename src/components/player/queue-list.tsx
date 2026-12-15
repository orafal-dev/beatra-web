import type { Track } from "@/lib/player-types";
import { CoverImage } from "@/components/player/cover-image";
import { ScrollArea } from "@/components/ui/scroll-area";

type QueueListProps = {
  tracks: Track[];
  busy?: boolean;
  onJump?: (position: number) => void;
};

export const QueueList = ({ tracks, busy = false, onJump }: QueueListProps) => {
  return (
    <section
      aria-labelledby="queue-heading"
      className="rounded-xl bg-surface-container border border-outline-variant flex flex-col min-h-0 h-full"
    >
      <div className="flex items-center justify-between px-4 py-3 border-b border-outline-variant">
        <h2 id="queue-heading" className="text-title-lg">
          Up next
        </h2>
        <span className="text-label-sm text-outline">{tracks.length} tracks</span>
      </div>
      <ScrollArea className="flex-1 max-h-[420px] lg:max-h-none">
        {tracks.length === 0 ? (
          <p className="p-4 text-body-md text-on-surface-variant">
            Queue is empty.
          </p>
        ) : (
          <ol className="p-2 space-y-1">
            {tracks.map((track, index) => (
              <li key={`${track.id}-${index}`}>
                <button
                  type="button"
                  disabled={busy || !onJump}
                  className="w-full flex items-center gap-3 rounded-lg px-2 py-2 text-left transition-colors duration-state-change hover:bg-surface-container-high focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-60"
                  aria-label={`Jump to queue item ${index + 1}: ${track.title} by ${track.artist}`}
                  onClick={() => onJump?.(index + 1)}
                >
                  <span className="w-5 text-center text-label-sm text-outline tabular-nums">
                    {index + 1}
                  </span>
                  <span className="relative size-10 shrink-0 overflow-hidden rounded-md bg-surface-container-high">
                    <CoverImage
                      src={track.coverUrl}
                      alt=""
                      fill
                      sizes="40px"
                    />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-title-md truncate">{track.title}</span>
                    <span className="block text-body-md text-on-surface-variant truncate">
                      {track.artist}
                      {track.requestedBy ? ` · @${track.requestedBy}` : ""}
                    </span>
                  </span>
                  <span className="text-label-sm text-outline tabular-nums">
                    {track.duration}
                  </span>
                </button>
              </li>
            ))}
          </ol>
        )}
      </ScrollArea>
    </section>
  );
};
