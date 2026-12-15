"use client";

import Image from "next/image";
import { Server } from "lucide-react";
import { useSelectedGuild } from "@/components/guild/selected-guild-provider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

type GuildSelectorProps = {
  className?: string;
};

const GuildIcon = ({
  name,
  iconUrl,
  size = "sm",
}: {
  name: string;
  iconUrl: string | null;
  size?: "sm" | "md";
}) => {
  const dim = size === "md" ? "size-6" : "size-5";
  if (iconUrl) {
    return (
      <Image
        src={iconUrl}
        alt=""
        width={size === "md" ? 24 : 20}
        height={size === "md" ? 24 : 20}
        className={cn(dim, "rounded-full object-cover shrink-0")}
      />
    );
  }
  return (
    <span
      className={cn(
        dim,
        "inline-flex items-center justify-center rounded-full bg-surface-container-highest text-[10px] font-semibold text-on-surface-variant shrink-0",
      )}
      aria-hidden="true"
    >
      {name.slice(0, 1).toUpperCase()}
    </span>
  );
};

export const GuildSelector = ({ className }: GuildSelectorProps) => {
  const { guildId, servers, loadingServers, serversError, setGuildId } =
    useSelectedGuild();

  const disabled = loadingServers || servers.length === 0;
  const placeholder = loadingServers
    ? "Loading servers…"
    : servers.length === 0
      ? "No servers"
      : "Select a server";

  return (
    <div className={cn("min-w-0", className)}>
      <Select
        value={guildId ?? undefined}
        onValueChange={(value) => setGuildId(value || null)}
        disabled={disabled}
      >
        <SelectTrigger
          size="default"
          aria-label="Active Discord server"
          className={cn(
            "h-10 w-full min-w-0 rounded-lg border-outline-variant bg-surface-container-high px-3 text-foreground shadow-none",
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
          {servers.map((server) => (
            <SelectItem
              key={server.id}
              value={server.id}
              className="rounded-lg py-2 pl-2 pr-8 focus:bg-surface-container-highest focus:text-foreground"
            >
              <span className="flex min-w-0 items-center gap-2.5">
                <GuildIcon
                  name={server.name}
                  iconUrl={server.iconUrl}
                  size="md"
                />
                <span className="min-w-0 flex-1 truncate">{server.name}</span>
                {server.botConnected ? (
                  <Server
                    className="size-3.5 text-success shrink-0"
                    aria-hidden="true"
                  />
                ) : null}
              </span>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {serversError ? (
        <p className="mt-2 text-label-sm text-on-surface-variant" role="status">
          {serversError}
        </p>
      ) : null}
    </div>
  );
};
