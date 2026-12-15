"use client";

import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { UserMenu } from "@/components/auth/user-menu";
import { GuildSelector } from "@/components/guild/guild-selector";
import { Button } from "@/components/ui/button";

type TopbarProps = {
  user?: {
    name?: string | null;
    email?: string | null;
    image?: string | null;
  } | null;
  title?: string;
};

export const Topbar = ({ user, title }: TopbarProps) => {
  const router = useRouter();

  return (
    <header className="sticky top-0 z-20 h-[var(--spacing-topbar)] flex items-center justify-between gap-4 px-4 lg:px-6 bg-canvas/80 backdrop-blur-md border-b border-outline-variant/60">
      <div className="flex items-center gap-3 min-w-0">
        <div className="hidden lg:flex items-center gap-1">
          <Button
            type="button"
            variant="secondary"
            size="icon"
            className="rounded-full size-8 bg-surface-container-high border border-outline-variant"
            aria-label="Go back"
            onClick={() => router.back()}
          >
            <ChevronLeft className="size-4" />
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="icon"
            className="rounded-full size-8 bg-surface-container-high border border-outline-variant"
            aria-label="Go forward"
            onClick={() => router.forward()}
          >
            <ChevronRight className="size-4" />
          </Button>
        </div>
        <LinkBrandMobile />
        {title ? (
          <h1 className="truncate text-title-lg lg:text-headline-md">{title}</h1>
        ) : null}
      </div>

      <div className="flex items-center gap-2 shrink-0 min-w-0">
        <GuildSelector className="lg:hidden w-[min(46vw,11rem)] shrink" />
        <span className="hidden sm:inline-flex items-center rounded-full border border-outline-variant bg-surface-container-high px-3 py-1 text-label-sm text-on-surface-variant">
          EN
        </span>
        <UserMenu user={user} />
      </div>
    </header>
  );
};

const LinkBrandMobile = () => (
  <a href="/" className="flex lg:hidden items-center gap-2" aria-label="Grajek home">
    <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground font-bold text-sm">
      G
    </span>
    <span className="text-title-md">Grajek</span>
  </a>
);
