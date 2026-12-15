"use client";

import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";

type LoginButtonProps = {
  callbackURL?: string;
  label?: string;
  variant?: "default" | "secondary" | "outline" | "ghost";
  className?: string;
  /** Sign out first so Discord can re-prompt and grant new scopes (e.g. guilds). */
  forceConsent?: boolean;
};

export const LoginButton = ({
  callbackURL = "/dashboard",
  label = "Login with Discord",
  variant = "default",
  className,
  forceConsent = false,
}: LoginButtonProps) => {
  const handleLogin = async () => {
    if (forceConsent) {
      await authClient.signOut({
        fetchOptions: {
          onSuccess: async () => {
            await authClient.signIn.social({
              provider: "discord",
              callbackURL,
            });
          },
        },
      });
      return;
    }

    await authClient.signIn.social({
      provider: "discord",
      callbackURL,
    });
  };

  return (
    <Button
      type="button"
      variant={variant}
      onClick={handleLogin}
      aria-label={label}
      className={className}
    >
      {label}
    </Button>
  );
};
