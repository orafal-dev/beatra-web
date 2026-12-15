import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";
import { createAuthMiddleware, APIError } from "better-auth/api";
import Database from "better-sqlite3";
import { Pool } from "pg";
import fs from "node:fs";
import path from "node:path";
import { isAllowedDiscordId } from "@/lib/allowlist";

const createDatabase = () => {
  const databaseUrl = process.env.DATABASE_URL;

  if (databaseUrl?.startsWith("postgres")) {
    return new Pool({ connectionString: databaseUrl });
  }

  const sqlitePath =
    process.env.SQLITE_PATH ||
    path.join(process.cwd(), "data", "beatra.db");

  fs.mkdirSync(path.dirname(sqlitePath), { recursive: true });
  return new Database(sqlitePath);
};

export const auth = betterAuth({
  database: createDatabase(),
  user: {
    additionalFields: {
      discordId: {
        type: "string",
        required: false,
        input: false,
      },
    },
  },
  socialProviders: {
    discord: {
      clientId: process.env.DISCORD_CLIENT_ID as string,
      clientSecret: process.env.DISCORD_CLIENT_SECRET as string,
      // Force Discord to show the consent screen so new scopes (guilds) can be granted.
      prompt: "consent",
      scope: ["guilds"],
      mapProfileToUser: (profile) => {
        const email =
          profile.email?.trim() || `${profile.id}@users.discord.local`;
        const name =
          profile.global_name || profile.username || "Discord user";
        return {
          email,
          name,
          image: profile.image_url,
          discordId: profile.id,
        };
      },
    },
  },
  databaseHooks: {
    account: {
      create: {
        before: async (account) => {
          if (
            account.providerId === "discord" &&
            !isAllowedDiscordId(account.accountId)
          ) {
            throw new APIError("FORBIDDEN", {
              message: "This Discord account is not allowed to sign in.",
            });
          }
        },
      },
    },
  },
  hooks: {
    after: createAuthMiddleware(async (ctx) => {
      const newSession = ctx.context.newSession;
      if (!newSession) return;

      const accounts = await ctx.context.internalAdapter.findAccounts(
        newSession.user.id,
      );
      const discord = accounts.find((account) => account.providerId === "discord");
      const discordId =
        discord?.accountId ||
        (newSession.user as { discordId?: string | null }).discordId ||
        "";

      if (!isAllowedDiscordId(discordId)) {
        await ctx.context.internalAdapter.deleteSession(
          newSession.session.token,
        );
        throw new APIError("FORBIDDEN", {
          message: "This Discord account is not allowed to sign in.",
        });
      }

      // Existing users created before discordId was added still have null —
      // backfill from the linked Discord account on every successful sign-in.
      const currentDiscordId = (
        newSession.user as { discordId?: string | null }
      ).discordId;
      if (discord?.accountId && currentDiscordId !== discord.accountId) {
        await ctx.context.internalAdapter.updateUser(newSession.user.id, {
          discordId: discord.accountId,
        });
      }
    }),
  },
  session: {
    cookieCache: {
      enabled: true,
      maxAge: 5 * 60,
    },
  },
  plugins: [nextCookies()],
});
