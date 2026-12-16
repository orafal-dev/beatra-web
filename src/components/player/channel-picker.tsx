"use client";

import { useCallback, useEffect, useState } from "react";
import { Headphones, Lock, RefreshCw, Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { PlayerActionBody, VoiceChannelInfo } from "@/lib/player-types";
import { cn } from "@/lib/utils";

type ChannelPickerProps = {
  guildId: string;
  busy?: boolean;
  connectedChannelId?: string | null;
  onAction?: (body: PlayerActionBody) => void | Promise<void>;
};

const channelLabel = (channel: VoiceChannelInfo) => {
  const parent = channel.parentName ? `${channel.parentName} / ` : "";
  return `${parent}${channel.name}`;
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
  const placeholder = loading
    ? "Loading channels…"
    : channels.length === 0
      ? "No voice channels"
      : "Select a voice channel";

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
          className="size-10 rounded-full shrink-0"
          disabled={loading || busy}
          aria-label="Refresh voice channels"
          onClick={() => void refresh()}
        >
          <RefreshCw className={cn("size-4", loading && "animate-spin")} />
        </Button>
      </div>

      {error ? (
        <p className="text-body-md text-on-surface-variant" role="alert">
          {error}
        </p>
      ) : null}

      <div className="flex flex-col sm:flex-row sm:items-center gap-2">
        <div className="min-w-0 flex-1">
          <Select
            value={selectedId || undefined}
            onValueChange={setSelectedId}
            disabled={busy || loading || channels.length === 0}
          >
            <SelectTrigger
              size="default"
              aria-label="Available voice channels"
              className={cn(
                "h-10 w-full min-w-0 rounded-full border-outline-variant bg-surface-container-high px-4 text-foreground shadow-none",
                "hover:bg-surface-container-highest focus-visible:border-outline focus-visible:ring-2 focus-visible:ring-primary/40",
                "dark:bg-surface-container-high dark:hover:bg-surface-container-highest",
              )}
            >
              <SelectValue placeholder={placeholder} />
            </SelectTrigger>
            <SelectContent
              position="popper"
              align="start"
              className="z-50 max-h-72 w-[var(--radix-select-trigger-width)] rounded-xl border border-outline-variant bg-surface-container-high text-foreground shadow-lg ring-1 ring-white/5"
            >
              {channels.map((channel) => (
                <SelectItem
                  key={channel.id}
                  value={channel.id}
                  disabled={!channel.joinable && !channel.connected}
                  className="rounded-lg py-2 pl-2 pr-8 focus:bg-surface-container-highest focus:text-foreground"
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    {channel.joinable || channel.connected ? (
                      <Volume2
                        className="size-4 shrink-0 text-on-surface-variant"
                        aria-hidden="true"
                      />
                    ) : (
                      <Lock
                        className="size-4 shrink-0 text-outline"
                        aria-hidden="true"
                      />
                    )}
                    <span className="min-w-0 flex-1 truncate">
                      {channelLabel(channel)}
                    </span>
                    {channel.connected ? (
                      <span className="text-label-sm text-success shrink-0">
                        bot
                      </span>
                    ) : null}
                    {channel.memberCount > 0 ? (
                      <span className="text-label-sm text-outline tabular-nums shrink-0">
                        {channel.memberCount}
                      </span>
                    ) : null}
                  </span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button
          type="button"
          disabled={
            busy ||
            loading ||
            !selectedId ||
            !onAction ||
            (selected ? !selected.joinable && !selected.connected : true)
          }
          className="h-10 rounded-full shrink-0 px-5"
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
