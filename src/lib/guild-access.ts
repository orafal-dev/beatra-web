import { listConnectedServers } from "@/lib/discord-guilds";
import { isLocalOpenPlayer } from "@/lib/local-open";
import { fetchGuildPlayerState } from "@/lib/musicbot";

/**
 * True when the signed-in user shares this guild with the MusicBot.
 */
export const userCanAccessGuild = async (
  guildId: string,
): Promise<{ allowed: boolean; error: string | null }> => {
  // Prefer MusicBot ownership when available — avoids Discord REST 429s.
  const botState = await fetchGuildPlayerState(guildId);
  if (botState.ok) {
    if (isLocalOpenPlayer()) {
      return { allowed: true, error: null };
    }
    const { servers, error } = await listConnectedServers();
    if (!error && servers.some((server) => server.id === guildId)) {
      return { allowed: true, error: null };
    }
    if (!error) {
      return {
        allowed: false,
        error: "MusicBot is not in this server, or you do not share it.",
      };
    }
    // Discord list failed but bot knows the guild — allow for local/dev continuity.
    if (isLocalOpenPlayer()) return { allowed: true, error: null };
    return { allowed: false, error };
  }

  if (botState.status === 404) {
    return { allowed: false, error: "Guild not found on MusicBot" };
  }

  const { servers, error } = await listConnectedServers();
  if (error) {
    return {
      allowed: false,
      error: `${botState.error}; also ${error}`,
    };
  }
  const match = servers.find((server) => server.id === guildId);
  if (!match) {
    return {
      allowed: false,
      error: "MusicBot is not in this server, or you do not share it.",
    };
  }
  return { allowed: true, error: null };
};
