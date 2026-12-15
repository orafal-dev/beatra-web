"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSelectedGuild } from "@/components/guild/selected-guild-provider";
import { PlayerShell } from "@/components/player/player-shell";
import { Button } from "@/components/ui/button";
import type { PlayerState } from "@/lib/player-types";
import { isGuildId } from "@/lib/selected-guild";

type PlayerGateProps = {
  urlGuildId?: string | null;
};

export const PlayerGate = ({ urlGuildId = null }: PlayerGateProps) => {
  const router = useRouter();
  const { guildId, selectedServer, ready, setGuildId } = useSelectedGuild();
  const [bootstrapped, setBootstrapped] = useState(false);

  useEffect(() => {
    if (!ready || bootstrapped) return;
    if (isGuildId(urlGuildId)) {
      setGuildId(urlGuildId);
      router.replace("/player");
    }
    setBootstrapped(true);
  }, [bootstrapped, ready, router, setGuildId, urlGuildId]);

  if (!ready || !bootstrapped) {
    return (
      <div className="rounded-xl border border-outline-variant bg-surface-container p-6">
        <p className="text-body-md text-on-surface-variant">Loading player…</p>
      </div>
    );
  }

  if (!guildId) {
    return (
      <div className="rounded-xl border border-outline-variant bg-surface-container p-8 space-y-4 max-w-xl">
        <h2 className="text-headline-md">Choose a server</h2>
        <p className="text-body-md text-on-surface-variant">
          Pick a Discord server from the sidebar selector. The player will keep
          using that server until you change it.
        </p>
        <Button asChild className="rounded-full">
          <Link href="/dashboard">Your Servers</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {selectedServer ? (
        <p className="text-label-sm text-outline">
          Playing in{" "}
          <span className="text-foreground">{selectedServer.name}</span>
        </p>
      ) : null}
      <PlayerLoader guildId={guildId} />
    </div>
  );
};

const PlayerLoader = ({ guildId }: { guildId: string }) => {
  const [initialState, setInitialState] = useState<PlayerState | null>(null);
  const [initialError, setInitialError] = useState<string | null>(null);
  const [loadedFor, setLoadedFor] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setLoadedFor(null);
      setInitialState(null);
      setInitialError(null);
      try {
        const response = await fetch(`/api/player/${guildId}/state`, {
          cache: "no-store",
        });
        const payload = (await response.json()) as {
          ok?: boolean;
          state?: PlayerState;
          error?: string;
        };
        if (cancelled) return;
        if (!response.ok || !payload.ok || !payload.state) {
          setInitialError(payload.error || "Could not load player state");
        } else {
          setInitialState(payload.state);
        }
      } catch {
        if (!cancelled) setInitialError("Could not reach the web player API");
      } finally {
        if (!cancelled) setLoadedFor(guildId);
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, [guildId]);

  if (loadedFor !== guildId) {
    return (
      <div className="rounded-xl border border-outline-variant bg-surface-container p-6">
        <p className="text-body-md text-on-surface-variant">
          Syncing player state…
        </p>
      </div>
    );
  }

  return (
    <PlayerShell
      guildId={guildId}
      initialState={initialState}
      initialError={initialError}
    />
  );
};
