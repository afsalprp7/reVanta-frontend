"use client";

import { useEffect, type ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useUser } from "@/hooks/use-user";
import { usePathname, useRouter } from "@/i18n/navigation";

/**
 * Wrap a page with this when it needs a logged-in user.
 *   - Not logged in   -> go to /login (and come back here after)
 *   - New user        -> go to /welcome first
 *
 * Note: this only decides what the screen shows. The real protection is on the backend,
 * which checks the login cookie on every request.
 */
export function LoginRequired({ children }: { children: ReactNode }) {
  const t = useTranslations("Account");
  const { isLoading, isLoggedIn, needsWelcome } = useUser();
  const router = useRouter();
  const pathname = usePathname();
  const isWelcomePage = pathname === "/welcome";
  const comeBackTo = encodeURIComponent(pathname);

  useEffect(() => {
    if (isLoading) {
      return;
    }
    if (!isLoggedIn) {
      router.replace(`/login?next=${comeBackTo}`);
      return;
    }
    if (needsWelcome && !isWelcomePage) {
      router.replace(`/welcome?next=${comeBackTo}`);
    }
  }, [isLoading, isLoggedIn, needsWelcome, isWelcomePage, comeBackTo, router]);

  const canShowPage = !isLoading && isLoggedIn && (!needsWelcome || isWelcomePage);

  if (!canShowPage) {
    return (
      <div className="flex justify-center py-24" role="status" aria-label={t("loading")}>
        <Loader2 className="size-8 animate-spin text-primary" aria-hidden />
      </div>
    );
  }

  return children;
}
