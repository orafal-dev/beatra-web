"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Compass, Headphones, Server, Search } from "lucide-react";
import { cn } from "@/lib/utils";

const tabs = [
  { href: "/", label: "Home", icon: Home },
  { href: "/#explore", label: "Explore", icon: Compass },
  { href: "/player", label: "Player", icon: Headphones },
  { href: "/dashboard", label: "Servers", icon: Server },
];

export const MobileNav = () => {
  const pathname = usePathname();

  return (
    <div className="lg:hidden fixed bottom-4 inset-x-0 z-30 flex justify-center px-4 pointer-events-none">
      <nav
        aria-label="Mobile"
        className="pointer-events-auto glass-chrome flex items-center gap-1 rounded-full border border-white/10 px-2 py-2 shadow-lg"
      >
        {tabs.map(({ href, label, icon: Icon }) => {
          const active =
            href === "/"
              ? pathname === "/"
              : pathname === href || pathname.startsWith(`${href.split("#")[0]}/`);

          return (
            <Link
              key={href}
              href={href}
              aria-label={label}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex flex-col items-center justify-center rounded-full size-14 transition-colors duration-state-change",
                active
                  ? "bg-surface-container-highest text-foreground"
                  : "text-on-surface-variant hover:text-foreground"
              )}
            >
              <Icon className="size-5" aria-hidden="true" />
              <span className="text-[10px] mt-0.5 font-medium">{label}</span>
            </Link>
          );
        })}
      </nav>

      <Link
        href="/player"
        aria-label="Search catalog"
        className="pointer-events-auto absolute right-6 bottom-2 glass-chrome flex size-14 items-center justify-center rounded-full border border-white/10 text-foreground shadow-lg transition-transform duration-state-change active:scale-95"
      >
        <Search className="size-5" aria-hidden="true" />
      </Link>
    </div>
  );
};
