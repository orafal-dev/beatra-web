"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { ConnectedServer } from "@/lib/discord-guilds";
import {
  isGuildId,
  readStoredGuildId,
  writeStoredGuildId,
} from "@/lib/selected-guild";

type SelectedGuildContextValue = {
  guildId: string | null;
  servers: ConnectedServer[];
  selectedServer: ConnectedServer | null;
  ready: boolean;
  loadingServers: boolean;
  serversError: string | null;
  setGuildId: (guildId: string | null) => void;
  refreshServers: () => Promise<void>;
};

const SelectedGuildContext = createContext<SelectedGuildContextValue | null>(
  null,
);

type SelectedGuildProviderProps = {
  children: ReactNode;
};

export const SelectedGuildProvider = ({
  children,
}: SelectedGuildProviderProps) => {
  const [guildId, setGuildIdState] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [servers, setServers] = useState<ConnectedServer[]>([]);
  const [loadingServers, setLoadingServers] = useState(true);
  const [serversError, setServersError] = useState<string | null>(null);

  const setGuildId = useCallback((next: string | null) => {
    const normalized = isGuildId(next) ? next : null;
    setGuildIdState(normalized);
    writeStoredGuildId(normalized);
  }, []);

  const refreshServers = useCallback(async () => {
    setLoadingServers(true);
    try {
      const response = await fetch("/api/servers", { cache: "no-store" });
      const payload = (await response.json()) as {
        ok?: boolean;
        servers?: ConnectedServer[];
        error?: string | null;
      };
      if (!response.ok || !payload.ok) {
        setServers([]);
        setServersError(payload.error || "Could not load servers");
        return;
      }
      const list = payload.servers || [];
      setServers(list);
      setServersError(payload.error || null);

      setGuildIdState((current) => {
        const stored = current ?? readStoredGuildId();
        if (stored && list.some((server) => server.id === stored)) {
          writeStoredGuildId(stored);
          return stored;
        }
        const fallback = list[0]?.id ?? null;
        writeStoredGuildId(fallback);
        return fallback;
      });
    } catch {
      setServers([]);
      setServersError("Could not reach the servers API");
    } finally {
      setLoadingServers(false);
      setReady(true);
    }
  }, []);

  useEffect(() => {
    const stored = readStoredGuildId();
    if (stored) setGuildIdState(stored);
    void refreshServers();
  }, [refreshServers]);

  const selectedServer = useMemo(
    () => servers.find((server) => server.id === guildId) ?? null,
    [guildId, servers],
  );

  const value = useMemo(
    () => ({
      guildId,
      servers,
      selectedServer,
      ready,
      loadingServers,
      serversError,
      setGuildId,
      refreshServers,
    }),
    [
      guildId,
      servers,
      selectedServer,
      ready,
      loadingServers,
      serversError,
      setGuildId,
      refreshServers,
    ],
  );

  return (
    <SelectedGuildContext.Provider value={value}>
      {children}
    </SelectedGuildContext.Provider>
  );
};

export const useSelectedGuild = (): SelectedGuildContextValue => {
  const value = useContext(SelectedGuildContext);
  if (!value) {
    throw new Error("useSelectedGuild must be used within SelectedGuildProvider");
  }
  return value;
};
