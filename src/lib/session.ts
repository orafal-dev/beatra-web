import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { isAllowedDiscordId } from "@/lib/allowlist";

export type AuthSession = NonNullable<
  Awaited<ReturnType<typeof auth.api.getSession>>
>;

export type SessionUser = AuthSession["user"] & {
  discordId?: string | null;
};

export const discordIdFromUser = (session: AuthSession): string => {
  const user = session.user as SessionUser;
  return user.discordId?.trim() || "";
};

export const resolveDiscordId = async (
  session: AuthSession,
): Promise<string> => {
  const fromUser = discordIdFromUser(session);
  if (fromUser) return fromUser;

  try {
    const accounts = await auth.api.listUserAccounts({
      headers: await headers(),
    });
    const discord = accounts.find((account) => account.providerId === "discord");
    return discord?.accountId?.trim() || "";
  } catch {
    return "";
  }
};

export const isAllowedSession = async (
  session: AuthSession,
): Promise<boolean> => isAllowedDiscordId(await resolveDiscordId(session));

export const readSession = async (): Promise<AuthSession | null> =>
  auth.api.getSession({ headers: await headers() });

export const requireAllowedSession = async (
  callbackUrl = "/dashboard",
): Promise<AuthSession> => {
  const session = await readSession();
  if (!session) {
    redirect(`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`);
  }
  if (!(await isAllowedSession(session))) {
    redirect("/unauthorized");
  }
  return session;
};
