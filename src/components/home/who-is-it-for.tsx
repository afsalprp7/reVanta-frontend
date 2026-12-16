import { ArrowRight, Check, Recycle, Store, Truck } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";

// One card per type of user. The text for each is in messages/*.json under "WhoIsItFor".
const CARDS = [
  { key: "sellers", icon: Recycle, href: "/sell", comingSoon: false },
  { key: "shops", icon: Store, href: "/join", comingSoon: false },
  { key: "wholesalers", icon: Truck, href: "/join", comingSoon: true },
] as const;

const POINTS = ["point1", "point2", "point3"] as const;

/** Home page section: what Re-Vanta offers to sellers, scrap shops and wholesalers. */
export function WhoIsItFor() {
  const t = useTranslations("WhoIsItFor");

  return (
    <section aria-labelledby="who-is-it-for" className="py-16 sm:py-20">
      <div className="mb-10 max-w-2xl space-y-3">
        <h2 id="who-is-it-for" className="text-3xl font-extrabold tracking-tight text-balance sm:text-4xl">
          {t("title")}
        </h2>
        <p className="text-lg text-muted-foreground">{t("subtitle")}</p>
      </div>

      <div className="grid gap-5 md:grid-cols-3">
        {CARDS.map(({ key, icon: Icon, href, comingSoon }) => (
          <article key={key} className="flex flex-col rounded-2xl border bg-card p-6">
            <div className="mb-4 flex items-center justify-between">
              <span className="inline-flex size-12 items-center justify-center rounded-xl bg-secondary text-primary">
                <Icon className="size-6" aria-hidden />
              </span>
              {comingSoon && (
                <span className="rounded-full bg-accent/20 px-3 py-1 text-xs font-semibold text-foreground">
                  {t("comingSoon")}
                </span>
              )}
            </div>

            <h3 className="text-xl font-bold">{t(`${key}.title`)}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{t(`${key}.text`)}</p>

            <ul className="mt-5 flex-1 space-y-3">
              {POINTS.map((point) => (
                <li key={point} className="flex gap-3 text-sm">
                  <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                  <span>{t(`${key}.${point}`)}</span>
                </li>
              ))}
            </ul>

            <Button asChild variant={key === "sellers" ? "default" : "outline"} className="mt-6 w-full">
              <Link href={href}>
                {t(`${key}.button`)} <ArrowRight data-icon="inline-end" />
              </Link>
            </Button>
          </article>
        ))}
      </div>
    </section>
  );
}
