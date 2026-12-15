"use client";

import { useCallback, useEffect, useState } from "react";
import { Headphones, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { PlayerActionBody, VoiceChannelInfo } from "@/lib/player-types";

type ChannelPickerProps = {
  guildId: string;
  busy?: boolean;
  connectedChannelId?: string | null;
  onAction?: (body: PlayerActionBody) => void | Promise<void>;
};

export const ChannelPicker = ({
  guildId,
  busy = false,
  connectedChannelId = null,
  onAction,
}: ChannelPickerProps) => {
  const [channels, setChannels] = useState<VoiceChannelInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState("");

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/player/${guildId}/channels`, {
        cache: "no-store",
      });
      const payload = (await response.json()) as {
        ok?: boolean;
        channels?: VoiceChannelInfo[];
        voiceChannelId?: string | null;
        error?: string;
      };
      if (!response.ok || !payload.ok) {
        setError(payload.error || "Could not load channels");
        setChannels([]);
        return;
      }
      setChannels(payload.channels || []);
      setError(null);
      const preferred =
        connectedChannelId ||
        payload.voiceChannelId ||
        payload.channels?.find((channel) => channel.connected)?.id ||
        payload.channels?.find((channel) => channel.joinable)?.id ||
        "";
      setSelectedId((current) => {
        if (current && payload.channels?.some((channel) => channel.id === current)) {
          return current;
        }
        return preferred || "";
      });
    } catch {
      setError("Could not reach the channels API");
      setChannels([]);
    } finally {
      setLoading(false);
    }
  }, [connectedChannelId, guildId]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const handleJoin = async () => {
    if (!selectedId || !onAction) return;
    await onAction({ action: "join", channelId: selectedId });
    void refresh();
  };

  const selected = channels.find((channel) => channel.id === selectedId);

  return (
    <section
      aria-labelledby="channels-heading"
      className="rounded-xl border border-outline-variant bg-surface-container p-4 space-y-3"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 id="channels-heading" className="text-title-lg">
            Voice channel
          </h2>
          <p className="text-body-md text-on-surface-variant">
            Join the same channel in Discord, then connect the bot here.
          </p>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="rounded-full shrink-0"
          disabled={loading || busy}
          aria-label="Refresh voice channels"
          onClick={() => void refresh()}
        >
          <RefreshCw className={`size-4 ${loading ? "animate-spin" : ""}`} />
        </Button>
      </div>

      {error ? (
        <p className="text-body-md text-on-surface-variant" role="alert">
          {error}
        </p>
      ) : null}

      <div className="flex flex-col sm:flex-row gap-2">
        <label className="sr-only" htmlFor="voice-channel-select">
          Available voice channels
        </label>
        <select
          id="voice-channel-select"
          value={selectedId}
          disabled={busy || loading || channels.length === 0}
          onChange={(event) => setSelectedId(event.target.value)}
          className="h-10 flex-1 rounded-full border border-outline-variant bg-surface-container-high px-4 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-60"
          aria-label="Available voice channels"
        >
          {channels.length === 0 ? (
            <option value="">No voice channels</option>
          ) : (
            channels.map((channel) => {
              const mark = channel.connected
                ? " · bot"
                : channel.joinable
                  ? ""
                  : " · locked";
              const parent = channel.parentName ? `${channel.parentName} / ` : "";
              return (
                <option key={channel.id} value={channel.id}>
                  {parent}
                  {channel.name}
                  {mark}
                  {channel.memberCount ? ` (${channel.memberCount})` : ""}
                </option>
              );
            })
          )}
        </select>
        <Button
          type="button"
          disabled={
            busy ||
            loading ||
            !selectedId ||
            !onAction ||
            (selected ? !selected.joinable && !selected.connected : true)
          }
          className="rounded-full shrink-0"
          aria-label="Join selected voice channel"
          onClick={() => void handleJoin()}
        >
          <Headphones className="size-4" aria-hidden="true" />
          {selected?.connected ? "Reconnect" : "Join"}
        </Button>
      </div>
    </section>
  );
};
