# Grajek Web — Discord Music Bot Player & Dashboard

Next.js web player and dashboard for the Grajek Discord music bot. Dark achromatic UI from the [Stitch design system](https://stitch.google.com/projects/6573553797480246004), Tailwind CSS + shadcn/ui, and Discord sign-in via [Better Auth](https://www.better-auth.com/).

## Requirements

- **Node.js** 20+ (22 LTS recommended)
- **npm** 10+
- A **Discord application** (OAuth2 client ID + secret) for Login with Discord
- **Database**
  - Local: SQLite (default, no extra services)
  - Production / Vercel: Postgres (`DATABASE_URL`) — e.g. [Neon](https://neon.tech) or Vercel Postgres

Requires the MusicBot process with its web control API enabled (`WEB_API_PORT` + `WEB_API_SECRET`).

## Features

- Landing / marketing shell matching the Grajek design tokens
- Discord OAuth sign-in (Better Auth)
- Protected **Web Player** synced to live MusicBot queue state
- Queue controls: view, add tracks, remove, clear
- Voice channel picker + join from the browser
- Playback controls (pause, skip, seek, volume, loop, shuffle) via the bot API
- Protected **Your Servers** dashboard
- Desktop sidebar + mobile frosted bottom nav

## Install (local)

### 1. Clone and install

```bash
git clone https://github.com/orafal-dev/beatra-web.git
cd beatra-web
npm install
```

### 2. Create environment file

```bash
cp .env.example .env.local
```

Fill in the values below (see [Environment variables](#environment-variables--where-to-get-them)).

### 3. Create auth tables

```bash
npm run auth:migrate
```

This applies Better Auth’s schema to SQLite (`./data/beatra.db`) or to Postgres when `DATABASE_URL` is set.

### 4. Run the app

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Environment variables — where to get them

Copy `.env.example` → `.env.local` and set:

| Variable | Required | Purpose |
| --- | --- | --- |
| `BETTER_AUTH_SECRET` | Yes | Signs session cookies |
| `BETTER_AUTH_URL` | Local / prod | Public app URL |
| `DISCORD_CLIENT_ID` | Yes | Discord OAuth client ID |
| `DISCORD_CLIENT_SECRET` | Yes | Discord OAuth client secret |
| `DISCORD_ALLOWED_USER_IDS` | No | Comma-separated Discord user IDs allowed to sign in (default `100010674691784704`) |
| `DISCORD_BOT_TOKEN` | No | MusicBot token — when set, Your Servers shows guilds shared with the bot |
| `MUSICBOT_API_BASE_URL` | For player | MusicBot web API base, e.g. `http://127.0.0.1:3847` |
| `MUSICBOT_API_SECRET` | For player | Same value as MusicBot `WEB_API_SECRET` |
| `DATABASE_URL` | Prod (Vercel) | Postgres connection string |
| `SQLITE_PATH` | No | Override local SQLite path |

### `BETTER_AUTH_SECRET`

1. In a terminal run:
   ```bash
   openssl rand -base64 32
   ```
2. Paste the output into `.env.local` as `BETTER_AUTH_SECRET=...`

### `BETTER_AUTH_URL`

- Local: `http://localhost:3000`
- Production: `https://your-domain.com`
- Vercel **Preview**: leave unset (Better Auth infers the host from the request)

### `DISCORD_CLIENT_ID` and `DISCORD_CLIENT_SECRET`

1. Open [Discord Developer Portal](https://discord.com/developers/applications)
2. Click **New Application** → name it (e.g. `Grajek Web`) → **Create**
3. Open **OAuth2** in the left sidebar
4. Under **Client information**, copy **Client ID** → `DISCORD_CLIENT_ID`
5. Click **Reset Secret** (or reveal) → copy **Client Secret** → `DISCORD_CLIENT_SECRET`
6. Under **Redirects**, click **Add Redirect** and add:
   - Local: `http://localhost:3000/api/auth/callback/discord`
   - Production: `https://YOUR_DOMAIN/api/auth/callback/discord`
7. Save changes

Scopes used by Better Auth Discord sign-in are handled by the library (`identify` / `email` / `guilds`). You do **not** need Privileged Gateway Intents for the web app.

> Tip: you can reuse the same Discord application as the MusicBot bot, or create a separate “web” application. Either works as long as the redirect URIs above are registered.

### MusicBot control API

1. In the MusicBot `.env` set:
   ```env
   WEB_API_HOST=127.0.0.1
   WEB_API_PORT=3847
   WEB_API_SECRET=long-random-string
   ```
2. Mirror those in `.env.local`:
   ```env
   MUSICBOT_API_BASE_URL=http://127.0.0.1:3847
   MUSICBOT_API_SECRET=long-random-string
   DISCORD_BOT_TOKEN=same-token-as-MusicBot-DISCORD_TOKEN
   ```
3. Start MusicBot (`npm start`), then this app (`npm run dev`).
4. Open **Your Servers** → **Open player**. Join the bot’s voice channel in Discord to use transport controls.

### Database

**Local (default)** — nothing to set. Auth uses SQLite at `./data/beatra.db`.

**Production (Vercel)** — SQLite is not suitable on serverless:

1. Create a free Postgres database on [Neon](https://console.neon.tech) (or Vercel Storage → Postgres)
2. Copy the connection string
3. Set `DATABASE_URL=postgresql://...` in Vercel project env vars
4. Run migrations against that database (locally with `DATABASE_URL=... npm run auth:migrate`, or in CI)

## Deploy

### Vercel (recommended)

1. Push this repo to GitHub
2. Import the project in [Vercel](https://vercel.com/new)
3. Set environment variables in **Project → Settings → Environment Variables**:
   - `BETTER_AUTH_SECRET`
   - `BETTER_AUTH_URL` = your production URL (Production env only)
   - `DISCORD_CLIENT_ID`
   - `DISCORD_CLIENT_SECRET`
   - `DATABASE_URL` (Postgres)
4. Add the production Discord redirect URI (see above)
5. Deploy. After the first deploy, run `DATABASE_URL=... npm run auth:migrate` once if tables are missing
6. Visit `/api/auth/ok` — it should return `{ "status": "ok" }`

### Docker / Node host

```bash
npm ci
npm run build
npm start
```

Ensure `BETTER_AUTH_URL` matches the public URL and Discord redirects are updated.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm start` | Start production server |
| `npm run lint` | ESLint |
| `npm run auth:migrate` | Apply Better Auth DB schema |

## Project structure

```
src/
  app/                 # App Router pages + auth API
  components/
    auth/              # Discord login / user menu
    layout/            # Sidebar, topbar, mobile nav
    player/            # Now playing, queue, controls
    ui/                # shadcn primitives
  lib/auth.ts          # Better Auth server config
  lib/auth-client.ts   # Better Auth React client
  proxy.ts             # Protects /player and /dashboard
DESIGN.md              # Design tokens from Stitch
```

## Design

UI tokens follow **Grajek — Dark Achromatic Media Shell** from Stitch project `6573553797480246004`. See [DESIGN.md](./DESIGN.md).

## License

Private / unlicensed unless you add one.
