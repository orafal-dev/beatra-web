import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { isAllowedDiscordId } from "@/lib/allowlist";
import { isLocalOpenPlayer, localOpenUser } from "@/lib/local-open";

export type AuthSession = NonNullable<
  Awaited<ReturnType<typeof auth.api.getSession>>
>;

export type SessionUser = AuthSession["user"] & {
  discordId?: string | null;
};

const localSession = (): AuthSession => {
  const user = localOpenUser();
  return {
    user: user as AuthSession["user"],
    session: {
      id: "local-open-session",
      userId: user.id,
      token: "local-open",
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
      createdAt: new Date(),
      updatedAt: new Date(),
      ipAddress: "127.0.0.1",
      userAgent: "local-open",
    },
  } as AuthSession;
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
): Promise<boolean> => {
  if (isLocalOpenPlayer() && session.session.id === "local-open-session") {
    return true;
  }
  return isAllowedDiscordId(await resolveDiscordId(session));
};

export const readSession = async (): Promise<AuthSession | null> => {
  try {
    const session = await auth.api.getSession({ headers: await headers() });
    if (session) return session;
  } catch {
    // Auth may fail when Discord OAuth env is incomplete.
  }
  if (isLocalOpenPlayer()) return localSession();
  return null;
};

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
