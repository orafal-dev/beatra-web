"use client";

import { useEffect, useState } from "react";
import {
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Volume2,
  Repeat,
  Shuffle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";
import type { PlayerActionBody } from "@/lib/player-types";

type PlayerControlsProps = {
  durationSeconds: number;
  currentTime: number;
  paused: boolean;
  volume: number;
  repeatMode: number;
  busy?: boolean;
  onAction?: (body: PlayerActionBody) => void;
  className?: string;
};

const formatTime = (seconds: number) => {
  const total = Math.max(0, Math.floor(seconds));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
};

export const PlayerControls = ({
  durationSeconds,
  currentTime,
  paused,
  volume,
  repeatMode,
  busy = false,
  onAction,
  className,
}: PlayerControlsProps) => {
  const [progress, setProgress] = useState(0);
  const [localVolume, setLocalVolume] = useState(volume);
  const [seeking, setSeeking] = useState(false);

  useEffect(() => {
    if (seeking) return;
    if (!durationSeconds) {
      setProgress(0);
      return;
    }
    setProgress(Math.min(100, (currentTime / durationSeconds) * 100));
  }, [currentTime, durationSeconds, seeking]);

  useEffect(() => {
    setLocalVolume(volume);
  }, [volume]);

  const handleSeekCommit = (value: number) => {
    setSeeking(false);
    if (!durationSeconds || !onAction) return;
    const seconds = Math.round((value / 100) * durationSeconds);
    onAction({ action: "seek", seconds });
  };

  const handleVolumeCommit = (value: number) => {
    setLocalVolume(value);
    onAction?.({ action: "volume", value: Math.round(value) });
  };

  const currentSeconds = durationSeconds
    ? Math.round((progress / 100) * durationSeconds)
    : 0;

  return (
    <div className={cn("space-y-4", className)}>
      <div className="space-y-2">
        <Slider
          value={[progress]}
          max={100}
          step={1}
          disabled={busy || !durationSeconds || !onAction}
          aria-label="Playback progress"
          onValueChange={(value) => {
            setSeeking(true);
            setProgress(value[0] ?? 0);
          }}
          onValueCommit={(value) => handleSeekCommit(value[0] ?? 0)}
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
            disabled={busy || !onAction}
            className="rounded-full text-on-surface-variant"
            aria-label="Shuffle"
            onClick={() => onAction?.({ action: "shuffle" })}
          >
            <Shuffle className="size-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            disabled={busy || !onAction}
            className="rounded-full"
            aria-label="Previous track"
            onClick={() => onAction?.({ action: "previous" })}
          >
            <SkipBack className="size-5" />
          </Button>
          <Button
            type="button"
            size="icon"
            disabled={busy || !onAction}
            className="rounded-full size-12"
            aria-label={paused ? "Play" : "Pause"}
            onClick={() => onAction?.({ action: "togglePause" })}
          >
            {paused ? (
              <Play className="size-5 fill-current" />
            ) : (
              <Pause className="size-5 fill-current" />
            )}
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            disabled={busy || !onAction}
            className="rounded-full"
            aria-label="Next track"
            onClick={() => onAction?.({ action: "skip" })}
          >
            <SkipForward className="size-5" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            disabled={busy || !onAction}
            className={cn(
              "rounded-full",
              repeatMode > 0 ? "text-foreground" : "text-on-surface-variant",
            )}
            aria-label="Cycle repeat mode"
            onClick={() => onAction?.({ action: "loop" })}
          >
            <Repeat className="size-4" />
          </Button>
        </div>

        <div className="flex items-center gap-2 min-w-[160px] flex-1 max-w-[220px]">
          <Volume2 className="size-4 text-outline shrink-0" aria-hidden="true" />
          <Slider
            value={[localVolume]}
            max={100}
            step={1}
            disabled={busy || !onAction}
            aria-label="Volume"
            onValueChange={(value) => setLocalVolume(value[0] ?? 0)}
            onValueCommit={(value) => handleVolumeCommit(value[0] ?? 0)}
          />
        </div>
      </div>
    </div>
  );
};
