"use client";

import { Check, Loader2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";

/** What the save bar says: nothing changed yet / unsaved changes / saved. */
export type SaveState = "idle" | "unsaved" | "saved";

interface SaveBarProps {
  saveState: SaveState;
  saving: boolean;
  /** An error message to show instead of the status, or null. */
  errorText: string | null;
  /** Button text. Default: "Save". */
  buttonText?: string;
}

/** Status text on the left, Save button on the right. */
export function SaveBar({ saveState, saving, errorText, buttonText }: SaveBarProps) {
  const t = useTranslations("Form");
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="min-w-0 text-sm" aria-live="polite">
        {errorText ? (
          <p role="alert" className="font-medium text-destructive">
            {errorText}
          </p>
        ) : saveState === "saved" ? (
          <p className="flex items-center gap-1.5 font-medium text-primary">
            <Check className="size-4" aria-hidden /> {t("saveBar.saved")}
          </p>
        ) : saveState === "unsaved" ? (
          <p className="flex items-center gap-2 font-medium">
            <span className="size-2 shrink-0 rounded-full bg-amber-500" aria-hidden /> {t("saveBar.unsaved")}
          </p>
        ) : (
          <p className="text-muted-foreground">{t("saveBar.idle")}</p>
        )}
      </div>
      <Button type="submit" size="lg" className="shrink-0 px-6" disabled={saving}>
        {saving ? (
          <>
            <Loader2 className="animate-spin" aria-hidden /> {t("saving")}
          </>
        ) : (
          (buttonText ?? t("save"))
        )}
      </Button>
    </div>
  );
}
