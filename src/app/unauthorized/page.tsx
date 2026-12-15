import Link from "next/link";
import { LoginButton } from "@/components/auth/login-button";
import { Button } from "@/components/ui/button";

export default function UnauthorizedPage() {
  return (
    <div className="min-h-dvh bg-background flex items-center justify-center px-4">
      <div className="w-full max-w-md rounded-xl bg-surface-container border border-outline-variant p-8 space-y-5 text-center">
        <h1 className="text-headline-md">Access restricted</h1>
        <p className="text-body-md text-on-surface-variant">
          This Discord account is not on the allowlist for Grajek Web. Sign in
          with an approved account, or ask an admin to add your Discord user ID.
        </p>
        <div className="flex flex-col gap-3">
          <LoginButton
            label="Try another Discord account"
            callbackURL="/dashboard"
            className="w-full rounded-full h-11"
          />
          <Button asChild variant="secondary" className="w-full rounded-full border border-outline-variant">
            <Link href="/">Back to home</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
