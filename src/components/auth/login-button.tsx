"use client";

import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";

type LoginButtonProps = {
  callbackURL?: string;
  label?: string;
  variant?: "default" | "secondary" | "outline" | "ghost";
  className?: string;
};

export const LoginButton = ({
  callbackURL = "/dashboard",
  label = "Login with Discord",
  variant = "default",
  className,
}: LoginButtonProps) => {
  const handleLogin = async () => {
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
