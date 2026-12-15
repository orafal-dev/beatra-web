"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AddTrackForm } from "@/components/player/add-track-form";
import { ChannelPicker } from "@/components/player/channel-picker";
import { NowPlaying } from "@/components/player/now-playing";
import { QueueList } from "@/components/player/queue-list";
import { TrackCard } from "@/components/player/track-card";
import { Button } from "@/components/ui/button";
import type { PlayerActionBody, PlayerState } from "@/lib/player-types";

const POLL_MS = 4000;

type PlayerShellProps = {
  guildId: string;
  initialState: PlayerState | null;
  initialError: string | null;
};

export const PlayerShell = ({
  guildId,
  initialState,
  initialError,
}: PlayerShellProps) => {
  const [state, setState] = useState<PlayerState | null>(initialState);
  const [error, setError] = useState<string | null>(initialError);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const noticeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showNotice = useCallback((message: string | null) => {
    if (noticeTimer.current) clearTimeout(noticeTimer.current);
    setNotice(message);
    if (message) {
      noticeTimer.current = setTimeout(() => setNotice(null), 3500);
    }
  }, []);

  const refresh = useCallback(async () => {
    try {
      const response = await fetch(`/api/player/${guildId}/state`, {
        cache: "no-store",
      });
      const payload = (await response.json()) as {
        ok?: boolean;
        state?: PlayerState;
        error?: string;
      };
      if (!response.ok || !payload.ok || !payload.state) {
        setError(payload.error || "Could not load player state");
        return;
      }
      setState(payload.state);
      setError(null);
    } catch {
      setError("Could not reach the web player API");
    }
  }, [guildId]);

  useEffect(() => {
    const timer = setInterval(() => {
      void refresh();
    }, POLL_MS);
    return () => clearInterval(timer);
  }, [refresh]);

  const handleAction = useCallback(
    async (body: PlayerActionBody) => {
      setBusy(true);
      try {
        const response = await fetch(`/api/player/${guildId}/actions`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
        const payload = (await response.json()) as {
          ok?: boolean;
          message?: string | null;
          state?: PlayerState;
          error?: string;
        };
        if (!response.ok) {
          showNotice(payload.error || "Action failed");
          return;
        }
        if (payload.state) setState(payload.state);
        if (payload.message) showNotice(payload.message.replace(/\*\*/g, ""));
        else if (payload.ok === false)
          showNotice(payload.error || "Nothing changed");
      } catch {
        showNotice("Could not reach MusicBot");
      } finally {
        setBusy(false);
      }
    },
    [guildId, showNotice],
  );

  if (error && !state) {
    return (
      <div className="rounded-xl border border-outline-variant bg-surface-container p-6 space-y-3">
        <p className="text-title-md">Player unavailable</p>
        <p className="text-body-md text-on-surface-variant">{error}</p>
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            className="rounded-full"
            onClick={() => void refresh()}
          >
            Retry
          </Button>
          <Button asChild variant="secondary" className="rounded-full">
            <Link href="/dashboard">Back to servers</Link>
          </Button>
        </div>
      </div>
    );
  }

  const nowPlaying = state?.nowPlaying ?? null;
  const queue = state?.queue ?? [];
  const recent = [
    ...(nowPlaying ? [nowPlaying] : []),
    ...queue.slice(0, 3),
    ...(state?.previous ?? []).slice(0, 3),
  ].filter(
    (track, index, all) =>
      all.findIndex((item) => item.id === track.id) === index,
  );

  return (
    <div className="space-y-8">
      {notice ? (
        <p
          role="status"
          className="rounded-lg border border-outline-variant bg-surface-container-high px-4 py-2 text-body-md text-on-surface-variant"
        >
          {notice}
        </p>
      ) : null}

      {error ? (
        <p className="text-body-md text-on-surface-variant">{error}</p>
      ) : null}

      <div className="grid lg:grid-cols-2 gap-4">
        <ChannelPicker
          guildId={guildId}
          busy={busy}
          connectedChannelId={state?.voiceChannelId}
          onAction={handleAction}
        />
        <AddTrackForm busy={busy} onAction={handleAction} />
      </div>

      {!state?.active || !nowPlaying ? (
        <div className="grid xl:grid-cols-[1fr_340px] gap-6 items-start">
          <div className="rounded-xl border border-outline-variant bg-surface-container p-8 space-y-3">
            <p className="text-title-lg">Nothing playing</p>
            <p className="text-body-md text-on-surface-variant max-w-xl">
              Join a voice channel above, then add a track to start playback
              {state?.guildName ? ` in ${state.guildName}` : ""}. You must be in
              the same Discord voice channel as the bot to control it.
            </p>
            <Button asChild variant="secondary" className="rounded-full">
              <Link href="/dashboard">Choose another server</Link>
            </Button>
          </div>
          <QueueList
            tracks={queue}
            busy={busy}
            onJump={(position) => void handleAction({ action: "jump", position })}
            onRemove={(position) =>
              void handleAction({ action: "remove", position })
            }
            onClear={() => void handleAction({ action: "clear" })}
          />
        </div>
      ) : (
        <div className="grid xl:grid-cols-[1fr_340px] gap-6 items-start">
          <NowPlaying
            track={nowPlaying}
            serverName={state.guildName}
            voiceChannel={state.voiceChannelName || "voice"}
            paused={state.paused}
            currentTime={state.currentTime}
            volume={state.volume}
            repeatMode={state.repeatMode}
            busy={busy}
            onAction={handleAction}
          />
          <QueueList
            tracks={queue}
            busy={busy}
            onJump={(position) => void handleAction({ action: "jump", position })}
            onRemove={(position) =>
              void handleAction({ action: "remove", position })
            }
            onClear={() => void handleAction({ action: "clear" })}
          />
        </div>
      )}

      {recent.length > 0 ? (
        <section aria-labelledby="recent-heading" className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 id="recent-heading" className="text-headline-md">
              Queue & recent
            </h2>
            <span className="text-label-sm text-outline">
              {state?.guildName || "Live"}
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {recent.map((track) => (
              <TrackCard key={`${track.id}-${track.title}`} track={track} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
};
