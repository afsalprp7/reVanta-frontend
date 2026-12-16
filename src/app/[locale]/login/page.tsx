import type { Metadata } from "next";
import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import { locale as rootLocale } from "next/root-params";
import { LoginForm } from "@/components/auth/login-form";
import { hasLocale } from "next-intl";
import { routing } from "@/i18n/routing";

export async function generateMetadata(): Promise<Metadata> {
  const requested = await rootLocale();
  const locale = hasLocale(routing.locales, requested) ? requested : routing.defaultLocale;
  const t = await getTranslations({ locale, namespace: "Login" });
  // Login pages have nothing to rank for; keep them out of search results.
  return { title: t("metaTitle"), robots: { index: false, follow: false } };
}

export default function LoginPage() {
  return (
    <div className="mx-auto flex w-full max-w-md flex-col px-4 py-12 sm:py-20">
      <div className="rounded-2xl border bg-card p-6 shadow-sm sm:p-8">
        {/* The form reads ?next= from the URL, which is only known at request time. */}
        <Suspense fallback={<div className="h-72" aria-hidden />}>
          <LoginForm />
        </Suspense>
      </div>
    </div>
  );
}
