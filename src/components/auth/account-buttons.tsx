"use client";

import { CircleUser } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { useLogout } from "@/hooks/use-logout";
import { useUser } from "@/hooks/use-user";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

interface AccountButtonsProps {
  /** true = buttons under each other (phone menu), false = side by side (header). */
  stacked?: boolean;
  /** Called after a click, e.g. to close the phone menu. */
  onClick?: () => void;
  className?: string;
}

/** Shows "Log in" when logged out, or the user's name (link to My profile) + "Log out" when logged in. */
export function AccountButtons({ stacked = false, onClick, className }: AccountButtonsProps) {
  const t = useTranslations("Account");
  const { user, isLoading, isLoggedIn } = useUser();
  const logout = useLogout();

  // While we ask the backend, show a grey box the same size as the button (no jumping layout).
  if (isLoading) {
    return <div aria-hidden className={cn("h-10 w-24 animate-pulse rounded-lg bg-muted", stacked && "h-11 w-full", className)} />;
  }

  if (!isLoggedIn || !user) {
    return (
      <Button asChild variant={stacked ? "default" : "outline"} size={stacked ? "lg" : "default"} className={cn(stacked && "w-full", className)}>
        <Link href="/login" onClick={onClick}>
          {t("login")}
        </Link>
      </Button>
    );
  }

  const handleLogout = () => {
    logout.mutate();
    if (onClick) {
      onClick();
    }
  };

  return (
    <div className={cn(stacked ? "flex flex-col gap-3" : "flex items-center gap-2", className)}>
      {/* The name is a link to "My profile". */}
      <Link
        href="/profile"
        onClick={onClick}
        title={t("profile")}
        className="flex min-w-0 items-center gap-2 rounded-lg px-1 py-1 text-sm font-medium underline-offset-4 hover:underline"
      >
        <CircleUser className="size-5 shrink-0 text-primary" aria-hidden />
        <span className="truncate sm:max-w-40">{user.name || user.email}</span>
        <span className="sr-only">({t("profile")})</span>
      </Link>
      <Button variant="outline" size={stacked ? "lg" : "default"} onClick={handleLogout} disabled={logout.isPending}>
        {logout.isPending ? t("loggingOut") : t("logout")}
      </Button>
    </div>
  );
}
