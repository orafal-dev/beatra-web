"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Headphones, Server } from "lucide-react";
import { GuildSelector } from "@/components/guild/guild-selector";
import { cn } from "@/lib/utils";

const primaryNav = [
  { href: "/", label: "Home", icon: Home },
  { href: "/player", label: "Web Player", icon: Headphones },
  { href: "/dashboard", label: "Your Servers", icon: Server },
];

export const Sidebar = () => {
  const pathname = usePathname();

  return (
    <aside className="hidden lg:flex w-[var(--spacing-sidebar)] shrink-0 flex-col bg-sidebar border-r border-sidebar-border h-dvh sticky top-0">
      <div className="px-5 pt-6 pb-4">
        <Link href="/" className="flex items-center gap-2.5 group" aria-label="Grajek home">
          <span className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground font-bold text-title-md transition-opacity duration-state-change group-hover:opacity-90">
            G
          </span>
          <span className="text-title-lg tracking-tight">Grajek</span>
        </Link>
      </div>

      <div className="px-4 pb-4">
        <p className="mb-2 px-1 text-label-sm uppercase tracking-wider text-outline">
          Server
        </p>
        <GuildSelector />
      </div>

      <nav className="flex-1 px-3 space-y-1" aria-label="Main">
        {primaryNav.map(({ href, label, icon: Icon }) => {
          const active =
            href === "/"
              ? pathname === "/"
              : pathname === href || pathname.startsWith(`${href}/`);

          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-title-md transition-colors duration-state-change",
                active
                  ? "bg-surface-container-high text-foreground"
                  : "text-on-surface-variant hover:bg-surface-container-high hover:text-foreground"
              )}
              aria-current={active ? "page" : undefined}
            >
              <Icon className="size-5 shrink-0" aria-hidden="true" />
              {label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
};
