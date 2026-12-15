"use client";

import { useRouter } from "next/navigation";
import { useSelectedGuild } from "@/components/guild/selected-guild-provider";
import { Button } from "@/components/ui/button";

type ServerCardActionsProps = {
  guildId: string;
};

export const ServerCardActions = ({ guildId }: ServerCardActionsProps) => {
  const router = useRouter();
  const { setGuildId, guildId: selectedId } = useSelectedGuild();
  const isActive = selectedId === guildId;

  const handleUseServer = () => {
    setGuildId(guildId);
    router.push("/player");
  };

  return (
    <Button
      type="button"
      className="rounded-full w-full mt-auto"
      size="sm"
      aria-label={
        isActive ? "Open player for this server" : "Use this server in the player"
      }
      onClick={handleUseServer}
    >
      {isActive ? "Open player" : "Use server"}
    </Button>
  );
};
