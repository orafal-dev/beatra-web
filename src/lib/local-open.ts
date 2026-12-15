/**
 * Explicit local/dev bypass only. Production (dc.orafal.dev) must leave
 * LOCAL_OPEN_PLAYER unset and use Discord OAuth.
 */
export const isLocalOpenPlayer = (): boolean => {
  const flag = (process.env.LOCAL_OPEN_PLAYER ?? "").toLowerCase();
  return ["1", "true", "yes", "on"].includes(flag);
};

export const localOpenUser = () => ({
  id: "local-open",
  name: "Local player",
  email: "local@grajek.dev",
  image: null as string | null,
  discordId: (process.env.DISCORD_ALLOWED_USER_IDS ?? "100010674691784704")
    .split(",")
    .map((id) => id.trim())
    .find(Boolean) || "100010674691784704",
  createdAt: new Date(),
  updatedAt: new Date(),
  emailVerified: false,
});
