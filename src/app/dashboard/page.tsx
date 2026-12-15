import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { Headphones, Users, Radio } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { auth } from "@/lib/auth";
import { servers } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

export default async function DashboardPage() {
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session) {
    redirect("/login?callbackUrl=/dashboard");
  }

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
              Manage Beatra in guilds you share with the bot. Demo servers are
              shown until Discord guild sync is connected.
            </p>
          </div>
          <Button asChild className="rounded-full px-6 shrink-0">
            <Link href="/player">
              <Headphones className="size-4" aria-hidden="true" />
              Open Web Player
            </Link>
          </Button>
        </section>

        <section aria-labelledby="servers-heading" className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 id="servers-heading" className="text-headline-md">
              Servers
            </h2>
            <span className="text-label-sm text-outline">
              {servers.length} guilds
            </span>
          </div>

          <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {servers.map((server) => (
              <article
                key={server.id}
                className="rounded-xl bg-surface-container border border-outline-variant p-5 flex flex-col gap-4 transition-colors duration-state-change hover:bg-surface-container-high"
              >
                <div className="flex items-start gap-3">
                  <div
                    className={cn(
                      "size-12 rounded-full bg-gradient-to-br shrink-0",
                      server.iconGradient
                    )}
                    aria-hidden="true"
                  />
                  <div className="min-w-0 flex-1">
                    <h3 className="text-title-lg truncate">{server.name}</h3>
                    <p className="text-body-md text-on-surface-variant flex items-center gap-1.5 mt-0.5">
                      <Users className="size-3.5" aria-hidden="true" />
                      {server.members.toLocaleString()} members
                    </p>
                  </div>
                  <span
                    className={cn(
                      "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-label-sm border",
                      server.isPlaying
                        ? "bg-success/15 text-success border-success/30"
                        : "bg-surface-container-high text-outline border-outline-variant"
                    )}
                  >
                    <Radio className="size-3" aria-hidden="true" />
                    {server.isPlaying ? "Live" : "Idle"}
                  </span>
                </div>

                <p className="text-body-md text-on-surface-variant">
                  {server.voiceChannel
                    ? `Playing in #${server.voiceChannel}`
                    : "Bot is not in a voice channel"}
                </p>

                <div className="flex gap-2 mt-auto">
                  <Button asChild className="rounded-full flex-1" size="sm">
                    <Link href="/player">Open player</Link>
                  </Button>
                  <Button
                    asChild
                    variant="secondary"
                    size="sm"
                    className="rounded-full border border-outline-variant"
                  >
                    <Link href="/player">Queue</Link>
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
