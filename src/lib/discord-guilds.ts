import { headers } from "next/headers";
import { auth } from "@/lib/auth";

export type DiscordGuild = {
  id: string;
  name: string;
  icon: string | null;
  owner?: boolean;
  permissions?: string;
  approximate_member_count?: number;
};

export type ConnectedServer = {
  id: string;
  name: string;
  iconUrl: string | null;
  members: number | null;
  owner: boolean;
  botConnected: boolean;
  canManage: boolean;
};

const MANAGE_GUILD = BigInt(0x20);
const ADMINISTRATOR = BigInt(0x8);
const BOT_GUILDS_TTL_MS = 5 * 60 * 1000;
const MAX_RETRIES = 4;

type CacheEntry = {
  expiresAt: number;
  guilds: DiscordGuild[];
};

const guildCache = new Map<string, CacheEntry>();

const sleep = (ms: number) =>
  new Promise<void>((resolve) => {
    setTimeout(resolve, ms);
  });

const guildIconUrl = (guild: DiscordGuild): string | null => {
  if (!guild.icon) return null;
  const ext = guild.icon.startsWith("a_") ? "gif" : "png";
  return `https://cdn.discordapp.com/icons/${guild.id}/${guild.icon}.${ext}?size=128`;
};

const canManageGuild = (permissions: string | undefined): boolean => {
  if (!permissions) return false;
  try {
    const bits = BigInt(permissions);
    return (
      (bits & ADMINISTRATOR) === ADMINISTRATOR ||
      (bits & MANAGE_GUILD) === MANAGE_GUILD
    );
  } catch {
    return false;
  }
};

const parseRetryAfterMs = async (response: Response): Promise<number> => {
  const header = response.headers.get("retry-after");
  if (header) {
    const asNumber = Number(header);
    if (!Number.isNaN(asNumber)) {
      // Discord may send seconds; values < 20 are almost always seconds.
      return asNumber < 100 ? asNumber * 1000 : asNumber;
    }
  }

  try {
    const body = (await response.clone().json()) as { retry_after?: number };
    if (typeof body.retry_after === "number") {
      return Math.ceil(body.retry_after * 1000);
    }
  } catch {
    // ignore
  }

  return 1000;
};

const fetchGuilds = async (
  token: string,
  authScheme: "Bearer" | "Bot",
): Promise<DiscordGuild[]> => {
  const cacheKey = `${authScheme}:${token.slice(0, 16)}`;
  const cached = guildCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.guilds;
  }

  let lastError: Error | null = null;

  for (let attempt = 0; attempt < MAX_RETRIES; attempt += 1) {
    const response = await fetch(
      "https://discord.com/api/v10/users/@me/guilds?with_counts=true",
      {
        headers: { Authorization: `${authScheme} ${token}` },
        cache: "no-store",
      },
    );

    if (response.status === 429) {
      const waitMs = Math.max(300, await parseRetryAfterMs(response));
      await sleep(waitMs + attempt * 200);
      lastError = new Error(
        `Discord guilds fetch failed (429): rate limited, retried after ${waitMs}ms`,
      );
      continue;
    }

    if (!response.ok) {
      const body = await response.text().catch(() => "");
      throw new Error(
        `Discord guilds fetch failed (${response.status}): ${body}`,
      );
    }

    const guilds = (await response.json()) as DiscordGuild[];
    guildCache.set(cacheKey, {
      guilds,
      expiresAt: Date.now() + BOT_GUILDS_TTL_MS,
    });
    return guilds;
  }

  throw lastError ?? new Error("Discord guilds fetch failed after retries");
};

const fetchUserGuilds = async (): Promise<DiscordGuild[] | null> => {
  try {
    const requestHeaders = await headers();
    const accounts = await auth.api.listUserAccounts({
      headers: requestHeaders,
    });
    const discordAccount = accounts.find(
      (account) => account.providerId === "discord",
    );
    if (!discordAccount) return null;

    // Only call Discord if the stored scopes already include guilds.
    if (!discordAccount.scopes?.includes("guilds")) {
      return null;
    }

    const tokenResult = await auth.api.getAccessToken({
      body: { accountId: discordAccount.id },
      headers: requestHeaders,
    });
    const accessToken = tokenResult?.accessToken;
    if (!accessToken) return null;

    return await fetchGuilds(accessToken, "Bearer");
  } catch {
    return null;
  }
};

export const listConnectedServers = async (): Promise<{
  servers: ConnectedServer[];
  error: string | null;
  needsGuildsReauth: boolean;
}> => {
  const botToken = process.env.DISCORD_BOT_TOKEN?.trim();

  try {
    // Prefer the MusicBot token: lists every guild the bot is actually in.
    if (botToken) {
      const botGuilds = await fetchGuilds(botToken, "Bot");
      // Soft enrichment only — never fail the page if user OAuth is rate-limited.
      const userGuilds = await fetchUserGuilds();

      const userById = new Map(
        (userGuilds ?? []).map((guild) => [guild.id, guild] as const),
      );

      const servers = botGuilds
        .map((guild) => {
          const userGuild = userById.get(guild.id);
          return {
            id: guild.id,
            name: guild.name,
            iconUrl: guildIconUrl(guild),
            members:
              guild.approximate_member_count ??
              userGuild?.approximate_member_count ??
              null,
            owner: userGuild?.owner ?? false,
            botConnected: true,
            canManage: canManageGuild(userGuild?.permissions),
          } satisfies ConnectedServer;
        })
        .sort((a, b) => a.name.localeCompare(b.name));

      return {
        servers,
        error: null,
        needsGuildsReauth: userGuilds === null,
      };
    }

    const userGuilds = await fetchUserGuilds();
    if (!userGuilds) {
      return {
        servers: [],
        error:
          "Could not load Discord servers. Re-authorize Discord to grant the guilds permission, or set DISCORD_BOT_TOKEN.",
        needsGuildsReauth: true,
      };
    }

    const servers = userGuilds
      .map((guild) => ({
        id: guild.id,
        name: guild.name,
        iconUrl: guildIconUrl(guild),
        members: guild.approximate_member_count ?? null,
        owner: guild.owner ?? false,
        botConnected: false,
        canManage: canManageGuild(guild.permissions),
      }))
      .sort((a, b) => a.name.localeCompare(b.name));

    return { servers, error: null, needsGuildsReauth: false };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Could not load Discord servers";
    return { servers: [], error: message, needsGuildsReauth: false };
  }
};
