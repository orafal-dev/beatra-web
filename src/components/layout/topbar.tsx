"use client";

import Link from "next/link";
import { UserMenu } from "@/components/auth/user-menu";
import { GuildSelector } from "@/components/guild/guild-selector";

type TopbarProps = {
  user?: {
    name?: string | null;
    email?: string | null;
    image?: string | null;
  } | null;
  title?: string;
};

export const Topbar = ({ user, title }: TopbarProps) => {
  return (
    <header className="sticky top-0 z-20 h-[var(--spacing-topbar)] flex items-center justify-between gap-4 px-4 lg:px-6 bg-canvas/80 backdrop-blur-md border-b border-outline-variant/60">
      <div className="flex items-center gap-3 min-w-0">
        <Link
          href="/player"
          className="flex lg:hidden items-center gap-2"
          aria-label="Grajek web player"
        >
          <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground font-bold text-sm">
            G
          </span>
          <span className="text-title-md">Grajek</span>
        </Link>
        {title ? (
          <h1 className="truncate text-title-lg lg:text-headline-md">{title}</h1>
        ) : null}
      </div>

      <div className="flex items-center gap-2 shrink-0 min-w-0">
        <GuildSelector className="lg:hidden w-[min(46vw,11rem)] shrink" />
        <UserMenu user={user} />
      </div>
    </header>
  );
};
