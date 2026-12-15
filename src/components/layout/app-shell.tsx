import { SelectedGuildProvider } from "@/components/guild/selected-guild-provider";
import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";
import { MobileNav } from "@/components/layout/mobile-nav";

type AppShellProps = {
  children: React.ReactNode;
  user?: {
    name?: string | null;
    email?: string | null;
    image?: string | null;
  } | null;
  title?: string;
  hideMobileNav?: boolean;
};

export const AppShell = ({
  children,
  user,
  title,
  hideMobileNav = false,
}: AppShellProps) => {
  return (
    <SelectedGuildProvider>
      <div className="min-h-dvh bg-background text-foreground flex">
        <Sidebar />
        <div className="flex-1 min-w-0 flex flex-col bg-canvas">
          <Topbar user={user} title={title} />
          <main className="flex-1 pb-28 lg:pb-10">{children}</main>
        </div>
        {!hideMobileNav ? <MobileNav /> : null}
      </div>
    </SelectedGuildProvider>
  );
};
