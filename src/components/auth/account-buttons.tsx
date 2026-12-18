"use client";

import { ChevronDown, CircleUser, LogOut, Store } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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

/**
 * Logged out: a "Log in" button.
 * Logged in, in the header: one button with the user's name that opens a small menu
 * (My profile, My shop for shop accounts, Log out). This keeps the header short.
 * Logged in, in the phone menu (stacked): the same links shown one under another.
 */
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

  const isShopAccount = user.roles.includes("LOCAL_SHOP") || user.roles.includes("WHOLESALER");

  const handleLogout = () => {
    logout.mutate();
    if (onClick) {
      onClick();
    }
  };

  // Phone menu: links one under another.
  if (stacked) {
    return (
      <div className={cn("flex flex-col gap-3", className)}>
        <Link
          href="/profile"
          onClick={onClick}
          className="flex min-w-0 items-center gap-2 rounded-lg px-1 py-1 text-sm font-medium underline-offset-4 hover:underline"
        >
          <CircleUser className="size-5 shrink-0 text-primary" aria-hidden />
          <span className="truncate">{user.name || user.email}</span>
          <span className="sr-only">({t("profile")})</span>
        </Link>
        {isShopAccount && (
          <Link
            href="/my-shop"
            onClick={onClick}
            className="flex items-center gap-2 rounded-lg px-1 py-1 text-sm font-medium underline-offset-4 hover:underline"
          >
            <Store className="size-5 shrink-0 text-primary" aria-hidden />
            {t("myShop")}
          </Link>
        )}
        <Button variant="outline" size="lg" onClick={handleLogout} disabled={logout.isPending}>
          {logout.isPending ? t("loggingOut") : t("logout")}
        </Button>
      </div>
    );
  }

  // Header: one button with the name, which opens the account menu.
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" className={cn("max-w-40 gap-2 whitespace-nowrap xl:max-w-56", className)}>
          <CircleUser className="size-5 shrink-0 text-primary" aria-hidden />
          <span className="truncate">{user.name || user.email}</span>
          <span className="sr-only">({t("menu")})</span>
          <ChevronDown className="size-4 shrink-0 text-muted-foreground" aria-hidden />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuLabel className="font-normal">
          <p className="truncate font-medium">{user.name || t("menu")}</p>
          <p className="truncate text-xs text-muted-foreground">{user.email}</p>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href="/profile">
            <CircleUser aria-hidden />
            {t("profile")}
          </Link>
        </DropdownMenuItem>
        {isShopAccount && (
          <DropdownMenuItem asChild>
            <Link href="/my-shop">
              <Store aria-hidden />
              {t("myShop")}
            </Link>
          </DropdownMenuItem>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={handleLogout} disabled={logout.isPending}>
          <LogOut aria-hidden />
          {logout.isPending ? t("loggingOut") : t("logout")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
