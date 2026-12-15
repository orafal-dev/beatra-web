import type {
  GuildChannels,
  PlayerActionBody,
  PlayerState,
  Track,
} from "@/lib/player-types";

const PLACEHOLDER_COVER = "/cover-placeholder.svg";

export type MusicbotResult<T> =
  | { ok: true; data: T }
  | { ok: false; status: number; error: string };

const apiBase = (): string | null => {
  const base = process.env.MUSICBOT_API_BASE_URL?.trim();
  return base ? base.replace(/\/$/, "") : null;
};

const apiSecret = (): string | null => {
  const secret = process.env.MUSICBOT_API_SECRET?.trim();
  return secret || null;
};

export const isMusicbotConfigured = (): boolean =>
  Boolean(apiBase() && apiSecret());

const normalizeTrack = (track: Track | null): Track | null => {
  if (!track) return null;
  return {
    ...track,
    coverUrl: track.coverUrl?.trim() || PLACEHOLDER_COVER,
    album: track.album || "Unknown",
    artist: track.artist || "Unknown",
  };
};

const normalizeState = (raw: PlayerState): PlayerState => ({
  ...raw,
  nowPlaying: normalizeTrack(raw.nowPlaying),
  queue: (raw.queue || []).map((track) => normalizeTrack(track)!),
  previous: (raw.previous || []).map((track) => normalizeTrack(track)!),
});

const musicbotFetch = async <T>(
  path: string,
  init: RequestInit & { discordUserId?: string } = {},
): Promise<MusicbotResult<T>> => {
  const base = apiBase();
  const secret = apiSecret();
  if (!base || !secret) {
    return {
      ok: false,
      status: 503,
      error:
        "MusicBot API is not configured. Set MUSICBOT_API_BASE_URL and MUSICBOT_API_SECRET.",
    };
  }

  const headers = new Headers(init.headers);
  headers.set("Authorization", `Bearer ${secret}`);
  headers.set("Accept", "application/json");
  if (init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (init.discordUserId) {
    headers.set("X-Discord-User-Id", init.discordUserId);
  }

  try {
    const response = await fetch(`${base}${path}`, {
      ...init,
      headers,
      cache: "no-store",
    });
    const payload = (await response.json().catch(() => ({}))) as {
      ok?: boolean;
      error?: string;
      message?: string;
    } & T;

    if (!response.ok || payload.ok === false) {
      return {
        ok: false,
        status: response.status,
        error:
          payload.error ||
          payload.message ||
          `MusicBot request failed (${response.status})`,
      };
    }

    return { ok: true, data: payload as T };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "MusicBot unreachable";
    return { ok: false, status: 502, error: message };
  }
};

export const fetchGuildPlayerState = async (
  guildId: string,
): Promise<MusicbotResult<PlayerState>> => {
  const result = await musicbotFetch<PlayerState & { ok: boolean }>(
    `/guilds/${guildId}/state`,
  );
  if (!result.ok) return result;
  const { ok: _ok, ...state } = result.data;
  return { ok: true, data: normalizeState(state as PlayerState) };
};

export const fetchGuildChannels = async (
  guildId: string,
): Promise<MusicbotResult<GuildChannels>> => {
  const result = await musicbotFetch<GuildChannels & { ok: boolean }>(
    `/guilds/${guildId}/channels`,
  );
  if (!result.ok) return result;
  const { ok: _ok, ...channels } = result.data;
  return { ok: true, data: channels as GuildChannels };
};

export const postGuildPlayerAction = async (
  guildId: string,
  discordUserId: string,
  body: PlayerActionBody,
): Promise<
  MusicbotResult<{ ok: boolean; message: string | null; state: PlayerState }>
> => {
  const result = await musicbotFetch<{
    ok: boolean;
    message?: string | null;
    state?: PlayerState;
    error?: string;
  }>(`/guilds/${guildId}/actions`, {
    method: "POST",
    body: JSON.stringify(body),
    discordUserId,
  });

  if (!result.ok) return result;
  if (!result.data.state) {
    return {
      ok: false,
      status: 502,
      error: result.data.error || "MusicBot returned no state",
    };
  }

  return {
    ok: true,
    data: {
      ok: Boolean(result.data.ok),
      message: result.data.message ?? null,
      state: normalizeState(result.data.state),
    },
  };
};

export const fetchMusicbotHealth = async (): Promise<
  MusicbotResult<{ status: string; guilds: number; uptime: number }>
> => musicbotFetch("/health");
