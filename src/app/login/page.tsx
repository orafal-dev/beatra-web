import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { LoginButton } from "@/components/auth/login-button";
import { auth } from "@/lib/auth";

type LoginPageProps = {
  searchParams: Promise<{ callbackUrl?: string }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const session = await auth.api.getSession({ headers: await headers() });
  const params = await searchParams;
  const callbackURL = params.callbackUrl || "/dashboard";

  if (session) {
    redirect(callbackURL);
  }

  return (
    <div className="min-h-dvh bg-background flex items-center justify-center px-4">
      <div className="w-full max-w-md rounded-xl bg-surface-container border border-outline-variant p-8 space-y-6">
        <div className="space-y-2 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-2 mx-auto"
            aria-label="Grajek home"
          >
            <span className="flex size-10 items-center justify-center rounded-lg bg-primary text-primary-foreground font-bold">
              B
            </span>
            <span className="text-title-lg">Grajek</span>
          </Link>
          <h1 className="text-headline-md pt-2">Sign in to continue</h1>
          <p className="text-body-md text-on-surface-variant">
            Use Discord to open the web player and manage your servers.
          </p>
        </div>

        <LoginButton
          callbackURL={callbackURL}
          label="Continue with Discord"
          className="w-full rounded-full h-11"
        />

        <p className="text-label-sm text-outline text-center">
          By continuing you agree to use Grajek with your Discord identity.
          We only request the scopes needed for sign-in.
        </p>

        <p className="text-center">
          <Link
            href="/"
            className="text-label-lg text-on-surface-variant hover:text-foreground transition-colors duration-state-change"
          >
            ← Back to home
          </Link>
        </p>
      </div>
    </div>
  );
}
