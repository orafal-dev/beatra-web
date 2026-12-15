import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";
import Database from "better-sqlite3";
import { Pool } from "pg";
import fs from "node:fs";
import path from "node:path";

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
  socialProviders: {
    discord: {
      clientId: process.env.DISCORD_CLIENT_ID as string,
      clientSecret: process.env.DISCORD_CLIENT_SECRET as string,
    },
  },
  session: {
    cookieCache: {
      enabled: true,
      maxAge: 5 * 60,
    },
  },
  plugins: [nextCookies()],
});
