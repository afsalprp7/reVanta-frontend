import type { Metadata } from "next";
import { Suspense } from "react";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { locale as rootLocale } from "next/root-params";
import { LoginRequired } from "@/components/auth/login-required";
import { WelcomeForm } from "@/components/auth/welcome-form";
import { routing } from "@/i18n/routing";

export async function generateMetadata(): Promise<Metadata> {
  const requested = await rootLocale();
  const locale = hasLocale(routing.locales, requested) ? requested : routing.defaultLocale;
  const t = await getTranslations({ locale, namespace: "Welcome" });
  return { title: t("metaTitle"), robots: { index: false, follow: false } };
}

/** The one-time screen after the first login: name + what you want to do. */
export default function WelcomePage() {
  return (
    <div className="mx-auto w-full max-w-md px-4 py-12 sm:py-16">
      <div className="rounded-2xl border bg-card p-6 shadow-sm sm:p-8">
        <Suspense>
          <LoginRequired>
            <WelcomeForm />
          </LoginRequired>
        </Suspense>
      </div>
    </div>
  );
}
