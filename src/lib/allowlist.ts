const DEFAULT_ALLOWED_DISCORD_IDS = ["100010674691784704"];

export const allowedDiscordIds = (): string[] => {
  const fromEnv = (process.env.DISCORD_ALLOWED_USER_IDS ?? "")
    .split(",")
    .map((id) => id.trim())
    .filter(Boolean);

  return fromEnv.length > 0 ? fromEnv : DEFAULT_ALLOWED_DISCORD_IDS;
};

export const isAllowedDiscordId = (discordId: string | null | undefined): boolean => {
  if (!discordId) return false;
  return allowedDiscordIds().includes(discordId);
};
