import { useTranslations } from "next-intl";
import { LanguageSwitcher } from "@/components/language-switcher";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { Logo } from "./logo";
import { MobileMenu } from "./mobile-menu";
import { LOGIN_HREF } from "./nav-items";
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
          <Button asChild variant="outline" className="hidden md:inline-flex">
            <Link href={LOGIN_HREF}>{t("login")}</Link>
          </Button>
          <MobileMenu />
        </div>
      </div>
    </header>
  );
}
