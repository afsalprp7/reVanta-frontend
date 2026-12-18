"use client";

import { Loader2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";

/** Big spinner while a page loads its data. */
export function PageLoading() {
  const t = useTranslations("Form");
  return (
    <div className="flex justify-center py-24" role="status" aria-label={t("loading")}>
      <Loader2 className="size-8 animate-spin text-primary" aria-hidden />
    </div>
  );
}

/** "Could not load" message with a Try again button. */
export function PageLoadError({ onRetry }: { onRetry: () => void }) {
  const t = useTranslations("Form");
  return (
    <div className="space-y-4 rounded-2xl border bg-card py-12 text-center">
      <p role="alert" className="text-sm font-medium text-destructive">
        {t("errors.loadFailed")}
      </p>
      <Button variant="outline" onClick={onRetry}>
        {t("tryAgain")}
      </Button>
    </div>
  );
}
