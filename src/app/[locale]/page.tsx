// Temporary component preview (F3–F5). Replaced by the real home page in F7.
import { ArrowRight, MapPin } from "lucide-react";
import { useTranslations } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { use } from "react";
import { ApiStatus } from "@/components/api-status";
import { LanguageSwitcher } from "@/components/language-switcher";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Locale } from "@/i18n/routing";

export default function Home({ params }: PageProps<"/[locale]">) {
  const { locale } = use(params);
  setRequestLocale(locale as Locale);
  const t = useTranslations();

  return (
    <main className="mx-auto max-w-3xl space-y-10 px-4 py-12 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <ApiStatus />
        <LanguageSwitcher />
      </div>

      <header className="space-y-3">
        <p className="text-sm font-medium tracking-widest text-primary uppercase">{t("Home.tagline")}</p>
        <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">Re-Vanta</h1>
        <p className="text-lg text-muted-foreground">{t("Home.subtitle")}</p>
        <div className="flex flex-wrap gap-3 pt-2">
          <Button size="lg">
            {t("Home.sellScrap")} <ArrowRight data-icon="inline-end" />
          </Button>
          <Button size="lg" variant="outline">
            <MapPin data-icon="inline-start" /> {t("Home.findShops")}
          </Button>
        </div>
      </header>

      <Card className="max-w-md">
        <CardHeader>
          <CardTitle>{t("Login.title")}</CardTitle>
          <CardDescription>{t("Login.description")}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          <Label htmlFor="email">{t("Login.emailLabel")}</Label>
          <Input id="email" type="email" placeholder={t("Login.emailPlaceholder")} autoComplete="email" />
        </CardContent>
        <CardFooter>
          <Button className="w-full">{t("Login.sendCode")}</Button>
        </CardFooter>
      </Card>
    </main>
  );
}
