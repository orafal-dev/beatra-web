import Link from "next/link";
import { headers } from "next/headers";
import { Headphones, Server, Zap, Languages, ListMusic } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { TrackCard } from "@/components/player/track-card";
import { LoginButton } from "@/components/auth/login-button";
import { auth } from "@/lib/auth";
import { recentTracks } from "@/lib/mock-data";

export default async function HomePage() {
  const session = await auth.api.getSession({ headers: await headers() });

  return (
    <AppShell user={session?.user ?? null}>
      <div className="px-4 lg:px-8 pt-6 space-y-12">
        <section className="rounded-xl bg-surface-container border border-outline-variant p-6 lg:p-10 overflow-hidden relative">
          <div className="relative z-10 max-w-2xl">
            <p className="text-label-sm uppercase tracking-wider text-outline mb-3">
              3.3M+ Discord users
            </p>
            <h1 className="text-[32px] leading-9 tracking-[-0.8px] font-bold lg:text-display-lg text-foreground">
              Free Discord music bot &amp; web player
            </h1>
            <p className="mt-4 text-body-lg text-on-surface-variant max-w-xl">
              Play YouTube, Spotify, Apple Music, SoundCloud &amp; more in your
              server — or drive the queue from this dashboard.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              {session ? (
                <>
                  <Button asChild className="rounded-full px-6">
                    <Link href="/player">Open the player</Link>
                  </Button>
                  <Button
                    asChild
                    variant="secondary"
                    className="rounded-full px-6 border border-outline-variant"
                  >
                    <Link href="/dashboard">Your Servers</Link>
                  </Button>
                </>
              ) : (
                <>
                  <LoginButton
                    label="Login with Discord"
                    callbackURL="/dashboard"
                    className="rounded-full px-6"
                  />
                  <Button
                    asChild
                    variant="secondary"
                    className="rounded-full px-6 border border-outline-variant"
                  >
                    <Link href="/player">Web Player</Link>
                  </Button>
                </>
              )}
            </div>
            <div className="mt-6 flex flex-wrap gap-2">
              {["/play", "/skip", "/queue", "/lyrics"].map((cmd) => (
                <code
                  key={cmd}
                  className="font-mono text-mono-sm text-foreground bg-surface-container-high px-2.5 py-1 rounded-sm border border-outline-variant"
                >
                  {cmd}
                </code>
              ))}
            </div>
          </div>
        </section>

        <section id="explore" aria-labelledby="features-heading" className="space-y-5">
          <div className="flex items-end justify-between gap-4">
            <h2 id="features-heading" className="text-headline-md">
              Built for Discord communities
            </h2>
          </div>
          <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {[
              {
                icon: Headphones,
                title: "Web player",
                body: "Listen in any browser, or drive your server's player from the dashboard.",
                href: "/player",
              },
              {
                icon: Server,
                title: "Your Servers",
                body: "See which guilds are live, jump into voice channels, and manage queues.",
                href: "/dashboard",
              },
              {
                icon: ListMusic,
                title: "4,000 queue size",
                body: "Stack playlists without hitting tiny limits. Perfect for long hangouts.",
                href: "/player",
              },
              {
                icon: Languages,
                title: "30 languages",
                body: "Slash commands and panels that speak your community's language.",
                href: "/dashboard",
              },
            ].map(({ icon: Icon, title, body, href }) => (
              <Link
                key={title}
                href={href}
                className="rounded-lg bg-surface-container border border-outline-variant p-4 flex flex-col gap-3 transition-colors duration-state-change hover:bg-surface-container-high focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
              >
                <Icon className="size-6 text-foreground" aria-hidden="true" />
                <h3 className="text-title-md">{title}</h3>
                <p className="text-body-md text-on-surface-variant flex-1">{body}</p>
                <span className="text-label-sm text-foreground">Open →</span>
              </Link>
            ))}
          </div>
        </section>

        <section aria-labelledby="recent-heading" className="space-y-5">
          <div className="flex items-center justify-between">
            <h2 id="recent-heading" className="text-headline-md">
              Trending in voice channels
            </h2>
            <Button asChild variant="ghost" className="rounded-full text-on-surface-variant">
              <Link href="/player">View all</Link>
            </Button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {recentTracks.map((track) => (
              <TrackCard key={track.id} track={track} />
            ))}
          </div>
        </section>

        <section className="rounded-xl bg-surface-container border border-outline-variant p-6 lg:p-8 flex flex-col lg:flex-row lg:items-center gap-6 justify-between">
          <div className="flex items-start gap-4">
            <span className="flex size-12 items-center justify-center rounded-full bg-surface-container-high border border-outline-variant">
              <Zap className="size-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-title-lg">Add Beatra to your Discord</h2>
              <p className="text-body-md text-on-surface-variant mt-1 max-w-lg">
                Connect, Speak, and slash commands — then open this dashboard to
                control playback from anywhere.
              </p>
            </div>
          </div>
          <Button asChild className="rounded-full px-6 shrink-0">
            <a
              href="https://discord.com/oauth2/authorize"
              target="_blank"
              rel="noreferrer"
            >
              Add to Discord
            </a>
          </Button>
        </section>
      </div>
    </AppShell>
  );
}
