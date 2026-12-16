import { cacheLife } from "next/cache";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Logo } from "./logo";
import { NAV_ITEMS } from "./nav-items";

// Cached for a day: pages stay pre-built, and the year still rolls over on 1 January.
async function CurrentYear() {
  "use cache";
  cacheLife("days");
  return <>{new Date().getFullYear()}</>;
}

export function SiteFooter() {
  const t = useTranslations("Footer");
  const nav = useTranslations("Nav");

  return (
    <footer className="border-t bg-muted/60">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-[2fr_1fr]">
        <div className="space-y-3">
          <Logo />
          <p className="text-sm font-medium text-primary">{t("tagline")}</p>
          <p className="max-w-sm text-sm text-muted-foreground">{t("about")}</p>
        </div>

        <nav aria-label={t("linksLabel")}>
          <ul className="space-y-2 text-sm">
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="text-muted-foreground transition-colors hover:text-foreground">
                  {nav(item.key)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="border-t">
        <p className="mx-auto max-w-6xl px-4 py-5 text-xs text-muted-foreground sm:px-6">
          © <CurrentYear /> Re-Vanta. {t("rights")}
        </p>
      </div>
    </footer>
  );
}
