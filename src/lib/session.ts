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

export const discordIdOf = (session: AuthSession): string => {
  const user = session.user as SessionUser;
  return user.discordId ?? "";
};

export const isAllowedSession = (session: AuthSession): boolean =>
  isAllowedDiscordId(discordIdOf(session));

export const readSession = async (): Promise<AuthSession | null> =>
  auth.api.getSession({ headers: await headers() });

export const requireAllowedSession = async (
  callbackUrl = "/dashboard",
): Promise<AuthSession> => {
  const session = await readSession();
  if (!session) {
    redirect(`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`);
  }
  if (!isAllowedSession(session)) {
    redirect("/unauthorized");
  }
  return session;
};
