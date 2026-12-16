import { useTranslations } from "next-intl";

const STEPS = ["step1", "step2", "step3"] as const;

/** Home page section: the 3 steps to sell scrap. */
export function HowItWorks() {
  const t = useTranslations("HowItWorks");

  return (
    <section aria-labelledby="how-it-works" className="rounded-3xl bg-primary px-6 py-14 text-primary-foreground sm:px-10">
      <h2 id="how-it-works" className="text-3xl font-extrabold tracking-tight sm:text-4xl">
        {t("title")}
      </h2>
      <p className="mt-3 max-w-2xl text-lg opacity-85">{t("subtitle")}</p>

      <ol className="mt-10 grid gap-8 md:grid-cols-3">
        {STEPS.map((step, index) => (
          <li key={step} className="space-y-2">
            <span className="inline-flex size-10 items-center justify-center rounded-full bg-primary-foreground font-bold text-primary">
              {index + 1}
            </span>
            <h3 className="pt-2 text-lg font-bold">{t(`${step}.title`)}</h3>
            <p className="opacity-85">{t(`${step}.text`)}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
