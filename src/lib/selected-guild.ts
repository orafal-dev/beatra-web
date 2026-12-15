export const SELECTED_GUILD_STORAGE_KEY = "grajek.selectedGuildId";

export const isGuildId = (value: string | null | undefined): value is string =>
  Boolean(value && /^\d{17,20}$/.test(value));

export const readStoredGuildId = (): string | null => {
  if (typeof window === "undefined") return null;
  try {
    const value = window.localStorage.getItem(SELECTED_GUILD_STORAGE_KEY);
    return isGuildId(value) ? value : null;
  } catch {
    return null;
  }
};

export const writeStoredGuildId = (guildId: string | null): void => {
  if (typeof window === "undefined") return;
  try {
    if (!guildId || !isGuildId(guildId)) {
      window.localStorage.removeItem(SELECTED_GUILD_STORAGE_KEY);
      return;
    }
    window.localStorage.setItem(SELECTED_GUILD_STORAGE_KEY, guildId);
  } catch {
    // ignore quota / private mode
  }
};
