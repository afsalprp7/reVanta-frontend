"use client";

import { BadgeCheck, Circle, CircleCheck, Clock, Store } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ShopType } from "@/lib/api/shop";
import { cn } from "@/lib/utils";

interface ShopStatusProps {
  /** null while the shop is not created yet. */
  shop: { name: string; verified: boolean } | null;
  type: ShopType;
  checklist: { label: string; done: boolean }[];
}

/**
 * The card at the top left:
 *   - no shop yet: "Set up your shop" + the 3 steps
 *   - shop exists: its name, type, and "Verified" or "Waiting for check"
 * and under it, the checklist of what is filled in.
 */
export function ShopStatus({ shop, type, checklist }: ShopStatusProps) {
  const t = useTranslations("Shop");
  const doneCount = checklist.filter((item) => item.done).length;
  const steps = t.raw("status.steps") as string[];

  return (
    <section className="rounded-2xl border bg-card p-5 shadow-sm">
      <div className="flex items-start gap-3">
        <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
          <Store className="size-6" aria-hidden />
        </span>
        <div className="min-w-0">
          <p className="truncate font-semibold">{shop ? shop.name : t("status.newTitle")}</p>
          <p className="text-sm text-muted-foreground">{t(`types.${type}`)}</p>
        </div>
      </div>

      {/* Verified / waiting (only when the shop exists) */}
      {shop && (
        <div
          className={cn(
            "mt-4 rounded-xl border p-3 text-sm",
            shop.verified ? "border-primary/30 bg-secondary/60" : "border-amber-300 bg-amber-50 dark:border-amber-500/40 dark:bg-amber-500/10",
          )}
        >
          <p className="flex items-center gap-1.5 font-semibold">
            {shop.verified ? <BadgeCheck className="size-4 text-primary" aria-hidden /> : <Clock className="size-4 text-amber-600" aria-hidden />}
            {shop.verified ? t("status.verified") : t("status.pending")}
          </p>
          <p className="mt-0.5 text-muted-foreground">{shop.verified ? t("status.verifiedText") : t("status.pendingText")}</p>
        </div>
      )}

      {/* The 3 steps (only before the shop exists) */}
      {!shop && (
        <ol className="mt-4 space-y-2">
          {steps.map((step, index) => (
            <li key={step} className="flex items-start gap-2.5 text-sm">
              <span className="inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-bold text-primary">
                {index + 1}
              </span>
              {step}
            </li>
          ))}
        </ol>
      )}

      {/* Checklist */}
      <div className="mt-5">
        <div className="flex items-center justify-between text-sm">
          <span className="font-medium">{t("checklist.title")}</span>
          <span className="text-muted-foreground">{t("checklist.done", { count: doneCount })}</span>
        </div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
          <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${(doneCount / checklist.length) * 100}%` }} />
        </div>
        <ul className="mt-3 space-y-1.5">
          {checklist.map((item) => (
            <li key={item.label} className={cn("flex items-center gap-2 text-sm", item.done ? "text-foreground" : "text-muted-foreground")}>
              {item.done ? <CircleCheck className="size-4 text-primary" aria-hidden /> : <Circle className="size-4" aria-hidden />}
              {item.label}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
