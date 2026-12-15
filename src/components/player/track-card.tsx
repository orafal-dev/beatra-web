import Image from "next/image";
import type { Track } from "@/lib/mock-data";

type TrackCardProps = {
  track: Track;
};

export const TrackCard = ({ track }: TrackCardProps) => {
  return (
    <article className="group rounded-lg bg-surface-container border border-outline-variant p-3 flex flex-col gap-3 transition-colors duration-state-change hover:bg-surface-container-high">
      <div className="relative aspect-square w-full overflow-hidden rounded-md bg-surface-container-high">
        <Image
          src={track.coverUrl}
          alt={`${track.title} cover art`}
          fill
          className="object-cover transition-transform duration-state-change group-hover:scale-[1.03]"
          sizes="(max-width: 768px) 40vw, 160px"
        />
      </div>
      <header className="min-w-0">
        <h3 className="text-title-md truncate">{track.title}</h3>
        <p className="text-body-md text-on-surface-variant truncate">{track.artist}</p>
      </header>
    </article>
  );
};
