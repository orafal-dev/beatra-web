"use client";

import { useSelectedGuild } from "@/components/guild/selected-guild-provider";

type GuildSelectorProps = {
  className?: string;
};

export const GuildSelector = ({ className }: GuildSelectorProps) => {
  const {
    guildId,
    servers,
    loadingServers,
    serversError,
    setGuildId,
  } = useSelectedGuild();

  return (
    <div className={className}>
      <label htmlFor="sidebar-guild-select" className="sr-only">
        Active Discord server
      </label>
      <select
        id="sidebar-guild-select"
        value={guildId ?? ""}
        disabled={loadingServers || servers.length === 0}
        onChange={(event) => setGuildId(event.target.value || null)}
        aria-label="Active Discord server"
        className="h-10 w-full rounded-lg border border-outline-variant bg-surface-container-high px-3 text-sm text-foreground outline-none transition-colors duration-state-change focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-60"
      >
        {servers.length === 0 ? (
          <option value="">
            {loadingServers ? "Loading servers…" : "No servers"}
          </option>
        ) : (
          servers.map((server) => (
            <option key={server.id} value={server.id}>
              {server.name}
            </option>
          ))
        )}
      </select>
      {serversError ? (
        <p className="mt-2 text-label-sm text-on-surface-variant" role="status">
          {serversError}
        </p>
      ) : null}
    </div>
  );
};
