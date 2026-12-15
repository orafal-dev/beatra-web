"use client";

import { useState } from "react";
import {
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Volume2,
  Repeat,
  Shuffle,
  ListMusic,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";

type PlayerControlsProps = {
  durationSeconds: number;
  className?: string;
};

const formatTime = (seconds: number) => {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
};

export const PlayerControls = ({
  durationSeconds,
  className,
}: PlayerControlsProps) => {
  const [playing, setPlaying] = useState(true);
  const [progress, setProgress] = useState(72);
  const [volume, setVolume] = useState(70);

  const currentSeconds = Math.round((progress / 100) * durationSeconds);

  return (
    <div className={cn("space-y-4", className)}>
      <div className="space-y-2">
        <Slider
          value={[progress]}
          max={100}
          step={1}
          aria-label="Playback progress"
          onValueChange={(value) => setProgress(value[0] ?? 0)}
          className="w-full"
        />
        <div className="flex justify-between text-label-sm text-outline tabular-nums">
          <span>{formatTime(currentSeconds)}</span>
          <span>{formatTime(durationSeconds)}</span>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="rounded-full text-on-surface-variant"
            aria-label="Shuffle"
          >
            <Shuffle className="size-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="rounded-full"
            aria-label="Previous track"
          >
            <SkipBack className="size-5" />
          </Button>
          <Button
            type="button"
            size="icon"
            className="rounded-full size-12"
            aria-label={playing ? "Pause" : "Play"}
            onClick={() => setPlaying((value) => !value)}
          >
            {playing ? <Pause className="size-5 fill-current" /> : <Play className="size-5 fill-current" />}
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="rounded-full"
            aria-label="Next track"
          >
            <SkipForward className="size-5" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="rounded-full text-on-surface-variant"
            aria-label="Repeat"
          >
            <Repeat className="size-4" />
          </Button>
        </div>

        <div className="flex items-center gap-2 min-w-[160px] flex-1 max-w-[220px]">
          <Volume2 className="size-4 text-outline shrink-0" aria-hidden="true" />
          <Slider
            value={[volume]}
            max={100}
            step={1}
            aria-label="Volume"
            onValueChange={(value) => setVolume(value[0] ?? 0)}
          />
          <ListMusic className="size-4 text-outline shrink-0" aria-hidden="true" />
        </div>
      </div>
    </div>
  );
};
