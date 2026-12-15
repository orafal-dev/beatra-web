import Link from "next/link";
import { headers } from "next/headers";
import { Headphones, Server, Languages, ListMusic } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { TrackCard } from "@/components/player/track-card";
import { LoginButton } from "@/components/auth/login-button";
import { auth } from "@/lib/auth";
import { isAllowedSession } from "@/lib/session";
import { recentTracks } from "@/lib/mock-data";

export default async function HomePage() {
  const session = await auth.api.getSession({ headers: await headers() });
  const allowed = session ? await isAllowedSession(session) : false;

  return (
    <AppShell user={allowed ? session?.user ?? null : null}>
      <div className="px-4 lg:px-8 pt-6 space-y-12">
        <section className="rounded-xl bg-surface-container border border-outline-variant p-6 lg:p-10 overflow-hidden relative">
          <div className="relative z-10 max-w-2xl">
            <p className="text-label-sm uppercase tracking-wider text-outline mb-3">
              Private Grajek dashboard
            </p>
            <h1 className="text-[32px] leading-9 tracking-[-0.8px] font-bold lg:text-display-lg text-foreground">
              Discord music bot &amp; web player
            </h1>
            <p className="mt-4 text-body-lg text-on-surface-variant max-w-xl">
              Drive queues from the browser and see which guilds share the bot.
              Access is limited to allowlisted Discord accounts.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              {allowed ? (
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
                <LoginButton
                  label="Login with Discord"
                  callbackURL="/dashboard"
                  className="rounded-full px-6"
                />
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
              Built for your Discord communities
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
                body: "See guilds you share with the bot and jump into the player.",
                href: "/dashboard",
              },
              {
                icon: ListMusic,
                title: "Queue controls",
                body: "Stack tracks for long hangouts without leaving the browser.",
                href: "/player",
              },
              {
                icon: Languages,
                title: "Allowlisted access",
                body: "Only approved Discord user IDs can sign in to this dashboard.",
                href: "/login",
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
              Recently in voice
            </h2>
            <Button asChild variant="ghost" className="rounded-full text-on-surface-variant">
              <Link href="/player">View player</Link>
            </Button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {recentTracks.map((track) => (
              <TrackCard key={track.id} track={track} />
            ))}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
