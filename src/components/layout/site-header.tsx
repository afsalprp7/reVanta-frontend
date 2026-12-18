import { useTranslations } from "next-intl";
import { AccountButtons } from "@/components/auth/account-buttons";
import { LanguageSwitcher } from "@/components/language-switcher";
import { Logo } from "./logo";
import { MobileMenu } from "./mobile-menu";
import { NavLinks } from "./nav-links";

export function SiteHeader() {
  const t = useTranslations("Nav");

  return (
    <header className="sticky top-0 z-40 border-b bg-background/85 backdrop-blur supports-backdrop-filter:bg-background/70">
      {/* The header uses the wide screen space (wider than the page content), so long Malayalam words fit on one line. */}
      <div className="mx-auto flex h-16 max-w-screen-2xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Logo />

        <nav aria-label={t("main")} className="hidden lg:block">
          <NavLinks />
        </nav>

        <div className="flex shrink-0 items-center gap-1 xl:gap-2">
          <LanguageSwitcher className="hidden lg:flex" />
          <AccountButtons className="hidden lg:flex" />
          <MobileMenu />
        </div>
      </div>
    </header>
  );
}
