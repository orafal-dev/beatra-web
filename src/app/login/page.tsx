import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { LoginButton } from "@/components/auth/login-button";
import { auth } from "@/lib/auth";
import { isAllowedSession } from "@/lib/session";

type LoginPageProps = {
  searchParams: Promise<{ callbackUrl?: string }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const session = await auth.api.getSession({ headers: await headers() });
  const params = await searchParams;
  const callbackURL = params.callbackUrl || "/dashboard";

  if (session) {
    if (await isAllowedSession(session)) {
      redirect(callbackURL.startsWith("/") ? callbackURL : "/dashboard");
    }
    redirect("/unauthorized");
  }

  return (
    <div className="min-h-dvh bg-background flex items-center justify-center px-4">
      <div className="w-full max-w-md rounded-xl bg-surface-container border border-outline-variant p-8 space-y-6">
        <div className="space-y-2 text-center">
          <div className="inline-flex items-center gap-2 mx-auto">
            <span className="flex size-10 items-center justify-center rounded-lg bg-primary text-primary-foreground font-bold">
              G
            </span>
            <span className="text-title-lg">Grajek</span>
          </div>
          <h1 className="text-headline-md pt-2">Sign in to continue</h1>
          <p className="text-body-md text-on-surface-variant">
            Use Discord to open the web player and manage your servers.
          </p>
        </div>

        <LoginButton
          callbackURL={callbackURL.startsWith("/") ? callbackURL : "/dashboard"}
          label="Continue with Discord"
          className="w-full rounded-full h-11"
        />

        <p className="text-label-sm text-outline text-center">
          Access is limited to allowlisted Discord accounts.
        </p>
      </div>
    </div>
  );
}
