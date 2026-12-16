import { ArrowRight, BadgeCheck, IndianRupee, MapPin, Sparkles } from "lucide-react";
import { useTranslations } from "next-intl";
import { HowItWorks } from "@/components/home/how-it-works";
import { WhoIsItFor } from "@/components/home/who-is-it-for";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";

const POINTS = [
  { icon: BadgeCheck, title: "verifiedTitle", text: "verifiedText" },
  { icon: IndianRupee, title: "pricesTitle", text: "pricesText" },
  { icon: Sparkles, title: "freeTitle", text: "freeText" },
] as const;

export default function HomePage() {
  const t = useTranslations("Home");

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6">
      <section className="max-w-3xl space-y-6 py-16 sm:py-24">
        <p className="text-sm font-semibold tracking-widest text-primary uppercase">{t("eyebrow")}</p>
        <h1 className="text-4xl leading-tight font-extrabold tracking-tight text-balance sm:text-5xl lg:text-6xl">
          {t("title")}
        </h1>
        <p className="max-w-2xl text-lg text-pretty text-muted-foreground sm:text-xl">{t("subtitle")}</p>
        <div className="flex flex-col gap-3 pt-2 sm:flex-row">
          <Button asChild size="lg">
            <Link href="/sell">
              {t("sellScrap")} <ArrowRight data-icon="inline-end" />
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/shops">
              <MapPin data-icon="inline-start" /> {t("findShops")}
            </Link>
          </Button>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        {POINTS.map(({ icon: Icon, title, text }) => (
          <div key={title} className="rounded-xl border bg-card p-5">
            <span className="mb-3 inline-flex size-10 items-center justify-center rounded-lg bg-secondary text-primary">
              <Icon className="size-5" aria-hidden />
            </span>
            <h2 className="font-semibold">{t(`points.${title}`)}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{t(`points.${text}`)}</p>
          </div>
        ))}
      </section>

      <WhoIsItFor />

      <div className="pb-20">
        <HowItWorks />
      </div>
    </div>
  );
}
