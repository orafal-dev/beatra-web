import { headers } from "next/headers";
import { auth } from "@/lib/auth";

export type DiscordGuild = {
  id: string;
  name: string;
  icon: string | null;
  owner: boolean;
  permissions: string;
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

const guildIconUrl = (guild: DiscordGuild): string | null => {
  if (!guild.icon) return null;
  const ext = guild.icon.startsWith("a_") ? "gif" : "png";
  return `https://cdn.discordapp.com/icons/${guild.id}/${guild.icon}.${ext}?size=128`;
};

const canManageGuild = (permissions: string): boolean => {
  try {
    const bits = BigInt(permissions);
    return (bits & ADMINISTRATOR) === ADMINISTRATOR || (bits & MANAGE_GUILD) === MANAGE_GUILD;
  } catch {
    return false;
  }
};

const fetchGuilds = async (
  token: string,
  authScheme: "Bearer" | "Bot",
): Promise<DiscordGuild[]> => {
  const response = await fetch(
    "https://discord.com/api/v10/users/@me/guilds?with_counts=true",
    {
      headers: { Authorization: `${authScheme} ${token}` },
      next: { revalidate: 60 },
    },
  );

  if (!response.ok) {
    const body = await response.text().catch(() => "");
    throw new Error(`Discord guilds fetch failed (${response.status}): ${body}`);
  }

  return (await response.json()) as DiscordGuild[];
};

const fetchBotGuildIds = async (): Promise<Set<string> | null> => {
  const botToken = process.env.DISCORD_BOT_TOKEN?.trim();
  if (!botToken) return null;

  try {
    const guilds = await fetchGuilds(botToken, "Bot");
    return new Set(guilds.map((guild) => guild.id));
  } catch {
    return null;
  }
};

export const listConnectedServers = async (): Promise<{
  servers: ConnectedServer[];
  error: string | null;
}> => {
  try {
    const requestHeaders = await headers();
    const accounts = await auth.api.listUserAccounts({
      headers: requestHeaders,
    });
    const discordAccount = accounts.find(
      (account) => account.providerId === "discord",
    );

    if (!discordAccount) {
      return {
        servers: [],
        error: "No Discord account linked. Sign in with Discord again.",
      };
    }

    if (!discordAccount.scopes?.includes("guilds")) {
      return {
        servers: [],
        error:
          "Guilds permission missing. Sign out and sign in again to grant access to your servers.",
      };
    }

    const tokenResult = await auth.api.getAccessToken({
      body: { accountId: discordAccount.id },
      headers: requestHeaders,
    });

    const accessToken = tokenResult?.accessToken;
    if (!accessToken) {
      return {
        servers: [],
        error:
          "Discord access token missing. Sign out and sign in again to grant the guilds scope.",
      };
    }

    const [userGuilds, botGuildIds] = await Promise.all([
      fetchGuilds(accessToken, "Bearer"),
      fetchBotGuildIds(),
    ]);

    const servers = userGuilds
      .map((guild) => {
        const botConnected = botGuildIds ? botGuildIds.has(guild.id) : false;
        return {
          id: guild.id,
          name: guild.name,
          iconUrl: guildIconUrl(guild),
          members: guild.approximate_member_count ?? null,
          owner: guild.owner,
          botConnected,
          canManage: canManageGuild(guild.permissions),
        } satisfies ConnectedServer;
      })
      .filter((server) => (botGuildIds ? server.botConnected : true))
      .sort((a, b) => a.name.localeCompare(b.name));

    return { servers, error: null };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Could not load Discord servers";
    return { servers: [], error: message };
  }
};
