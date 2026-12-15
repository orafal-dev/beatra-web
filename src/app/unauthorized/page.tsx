import { LoginButton } from "@/components/auth/login-button";

export default function UnauthorizedPage() {
  return (
    <div className="min-h-dvh bg-background flex items-center justify-center px-4">
      <div className="w-full max-w-md rounded-xl bg-surface-container border border-outline-variant p-8 space-y-5 text-center">
        <div className="inline-flex items-center gap-2 mx-auto">
          <span className="flex size-10 items-center justify-center rounded-lg bg-primary text-primary-foreground font-bold">
            G
          </span>
          <span className="text-title-lg">Grajek</span>
        </div>
        <h1 className="text-headline-md">Access restricted</h1>
        <p className="text-body-md text-on-surface-variant">
          This Discord account is not on the allowlist for Grajek Web. Sign in
          with an approved account, or ask an admin to add your Discord user ID.
        </p>
        <LoginButton
          forceConsent
          label="Try another Discord account"
          callbackURL="/dashboard"
          className="w-full rounded-full h-11"
        />
      </div>
    </div>
  );
}
