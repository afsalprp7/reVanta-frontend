"use client";

import { useLocale, useTranslations } from "next-intl";
import type { Material } from "@/lib/api/shop";
import { cn } from "@/lib/utils";

/**
 * What the shop buys: { materialId: priceText }.
 * A material that is in here is ticked. The price is the text in the box ("" = no price, "ask the shop").
 */
export type ChosenMaterials = Record<string, string>;

interface MaterialsPickerProps {
  materials: Material[];
  chosen: ChosenMaterials;
  onChange: (chosen: ChosenMaterials) => void;
}

/** Main materials and their smaller kinds in one simple list, e.g. Paper, Newspaper, Cardboard, ... */
function flatList(materials: Material[]): { material: Material; parent: Material | null }[] {
  const list: { material: Material; parent: Material | null }[] = [];
  for (const main of materials) {
    list.push({ material: main, parent: null });
    for (const child of main.children) {
      list.push({ material: child, parent: main });
    }
  }
  return list;
}

/** A grid of materials: tick the ones you buy, then type a price (optional). */
export function MaterialsPicker({ materials, chosen, onChange }: MaterialsPickerProps) {
  const t = useTranslations("Shop.materials");
  const locale = useLocale();

  const toggle = (id: string) => {
    const next = { ...chosen };
    if (id in next) {
      delete next[id];
    } else {
      next[id] = "";
    }
    onChange(next);
  };

  const setPrice = (id: string, price: string) => {
    onChange({ ...chosen, [id]: price });
  };

  return (
    <ul className="grid gap-3 p-5 sm:grid-cols-2 xl:grid-cols-3">
      {flatList(materials).map(({ material, parent }) => {
        const isChosen = material.id in chosen;
        // Name in the page's language, and the other language underneath.
        const name = locale === "ml" ? material.nameMl : material.nameEn;
        const otherName = locale === "ml" ? material.nameEn : material.nameMl;
        const parentName = parent ? (locale === "ml" ? parent.nameMl : parent.nameEn) : null;
        const checkboxId = `material-${material.id}`;
        const priceId = `price-${material.id}`;

        return (
          <li
            key={material.id}
            className={cn("rounded-xl border p-3.5 transition-colors", isChosen ? "border-primary bg-secondary/60" : "hover:border-primary/40")}
          >
            <label htmlFor={checkboxId} className="flex cursor-pointer items-start gap-3">
              <input
                id={checkboxId}
                type="checkbox"
                checked={isChosen}
                onChange={() => toggle(material.id)}
                className="mt-0.5 size-5 shrink-0 accent-primary"
              />
              <span className="min-w-0">
                <span className="block font-medium">
                  {name}
                  {parentName && <span className="ml-1.5 text-xs font-normal text-muted-foreground">· {parentName}</span>}
                </span>
                <span className="block text-xs text-muted-foreground">{otherName}</span>
              </span>
            </label>

            {/* Price box: only for ticked materials */}
            {isChosen && (
              <div className="mt-3 flex items-center gap-2 pl-8">
                <label htmlFor={priceId} className="sr-only">
                  {t("price")} {name}
                </label>
                <div className="flex h-9 flex-1 items-center rounded-lg border bg-background focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50">
                  <span className="pl-3 text-sm text-muted-foreground">₹</span>
                  <input
                    id={priceId}
                    type="text"
                    inputMode="decimal"
                    maxLength={9}
                    placeholder="—"
                    value={chosen[material.id] ?? ""}
                    onChange={(e) => setPrice(material.id, e.target.value)}
                    className="h-full w-full min-w-0 bg-transparent px-2 text-sm outline-none"
                  />
                </div>
                <span className="shrink-0 text-xs text-muted-foreground">{t(`units.${material.unit}`)}</span>
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
