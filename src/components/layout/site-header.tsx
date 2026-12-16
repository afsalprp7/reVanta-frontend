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
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Logo />

        <nav aria-label={t("main")} className="hidden md:block">
          <NavLinks />
        </nav>

        <div className="flex items-center gap-2">
          <LanguageSwitcher className="hidden md:flex" />
          <AccountButtons className="hidden md:flex" />
          <MobileMenu />
        </div>
      </div>
    </header>
  );
}
