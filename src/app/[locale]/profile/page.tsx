import type { Metadata } from "next";
import { Suspense } from "react";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { locale as rootLocale } from "next/root-params";
import { LoginRequired } from "@/components/auth/login-required";
import { ProfileForm } from "@/components/profile/profile-form";
import { routing } from "@/i18n/routing";

async function getT() {
  const requested = await rootLocale();
  const locale = hasLocale(routing.locales, requested) ? requested : routing.defaultLocale;
  return getTranslations({ locale, namespace: "Profile" });
}

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("metaTitle"), robots: { index: false, follow: false } };
}

/** My profile: phone, WhatsApp, district and location on the map. */
export default async function ProfilePage() {
  const t = await getT();
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <header className="mb-6 sm:mb-8">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{t("title")}</h1>
        <p className="mt-1 text-muted-foreground">{t("subtitle")}</p>
      </header>
      <Suspense>
        <LoginRequired>
          <ProfileForm />
        </LoginRequired>
      </Suspense>
    </div>
  );
}
