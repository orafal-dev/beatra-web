import { AppShell } from "@/components/layout/app-shell";
import { PlayerGate } from "@/components/player/player-gate";
import { requireAllowedSession } from "@/lib/session";

type PlayerPageProps = {
  searchParams: Promise<{ guild?: string }>;
};

export default async function PlayerPage({ searchParams }: PlayerPageProps) {
  const session = await requireAllowedSession("/player");
  const params = await searchParams;
  const urlGuildId = params.guild?.trim() || null;

  return (
    <AppShell user={session.user} title="Web Player">
      <div className="px-4 lg:px-8 pt-6 space-y-4">
        <PlayerGate urlGuildId={urlGuildId} />
      </div>
    </AppShell>
  );
}
