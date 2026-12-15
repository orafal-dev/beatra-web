import Link from "next/link";
import Image from "next/image";
import { Headphones, Users, Radio, Server } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { LoginButton } from "@/components/auth/login-button";
import { listConnectedServers } from "@/lib/discord-guilds";
import { requireAllowedSession } from "@/lib/session";
import { cn } from "@/lib/utils";

export default async function DashboardPage() {
  const session = await requireAllowedSession("/dashboard");
  const { servers, error, needsGuildsReauth } = await listConnectedServers();

  return (
    <AppShell user={session.user} title="Your Servers">
      <div className="px-4 lg:px-8 pt-6 space-y-8">
        <section className="rounded-xl bg-surface-container border border-outline-variant p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-label-sm uppercase tracking-wider text-outline mb-1">
              Signed in as
            </p>
            <h2 className="text-headline-md">{session.user.name}</h2>
            <p className="text-body-md text-on-surface-variant mt-1">
              Guilds where MusicBot is connected.
            </p>
          </div>
          <Button asChild className="rounded-full px-6 shrink-0">
            <Link href="/player">
              <Headphones className="size-4" aria-hidden="true" />
              Open Web Player
            </Link>
          </Button>
        </section>

        {needsGuildsReauth && !error ? (
          <div className="rounded-xl border border-outline-variant bg-surface-container p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-body-md text-on-surface-variant">
              Optional: re-authorize Discord to show which of these servers you
              own or can manage.
            </p>
            <LoginButton
              forceConsent
              callbackURL="/dashboard"
              label="Re-authorize Discord"
              variant="secondary"
              className="rounded-full border border-outline-variant shrink-0"
            />
          </div>
        ) : null}

        <section aria-labelledby="servers-heading" className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 id="servers-heading" className="text-headline-md">
              Connected servers
            </h2>
            <span className="text-label-sm text-outline">
              {servers.length} guild{servers.length === 1 ? "" : "s"}
            </span>
          </div>

          {error ? (
            <div className="rounded-xl border border-outline-variant bg-surface-container p-5 space-y-3">
              <p className="text-body-md text-on-surface-variant">{error}</p>
              {needsGuildsReauth ? (
                <LoginButton
                  forceConsent
                  callbackURL="/dashboard"
                  label="Re-authorize Discord"
                  className="rounded-full"
                />
              ) : null}
            </div>
          ) : null}

          {!error && servers.length === 0 ? (
            <div className="rounded-xl border border-outline-variant bg-surface-container p-8 text-center space-y-3">
              <Server className="size-8 mx-auto text-outline" aria-hidden="true" />
              <p className="text-title-md">No shared servers yet</p>
              <p className="text-body-md text-on-surface-variant max-w-md mx-auto">
                Invite the MusicBot to a Discord server, then refresh this page.
              </p>
            </div>
          ) : null}

          <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {servers.map((server) => (
              <article
                key={server.id}
                className="rounded-xl bg-surface-container border border-outline-variant p-5 flex flex-col gap-4 transition-colors duration-state-change hover:bg-surface-container-high"
              >
                <div className="flex items-start gap-3">
                  {server.iconUrl ? (
                    <Image
                      src={server.iconUrl}
                      alt=""
                      width={48}
                      height={48}
                      className="size-12 rounded-full object-cover shrink-0"
                    />
                  ) : (
                    <div
                      className="size-12 rounded-full bg-surface-container-highest flex items-center justify-center text-title-md shrink-0"
                      aria-hidden="true"
                    >
                      {server.name.slice(0, 1).toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <h3 className="text-title-lg truncate">{server.name}</h3>
                    <p className="text-body-md text-on-surface-variant flex items-center gap-1.5 mt-0.5">
                      <Users className="size-3.5" aria-hidden="true" />
                      {server.members != null
                        ? `${server.members.toLocaleString()} members`
                        : "Member count unavailable"}
                      {server.owner ? " · Owner" : ""}
                    </p>
                  </div>
                  <span
                    className={cn(
                      "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-label-sm border",
                      server.botConnected
                        ? "bg-success/15 text-success border-success/30"
                        : "bg-surface-container-high text-outline border-outline-variant"
                    )}
                  >
                    <Radio className="size-3" aria-hidden="true" />
                    {server.botConnected ? "Bot" : "No bot"}
                  </span>
                </div>

                <p className="text-body-md text-on-surface-variant">
                  {server.canManage
                    ? "You can manage this server"
                    : "MusicBot is connected here"}
                </p>

                <div className="flex gap-2 mt-auto">
                  <Button asChild className="rounded-full flex-1" size="sm">
                    <Link href={`/player?guild=${server.id}`}>Open player</Link>
                  </Button>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
