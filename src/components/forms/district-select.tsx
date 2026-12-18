"use client";

import { useTranslations } from "next-intl";
import { KERALA_DISTRICTS } from "@/lib/kerala";

interface DistrictSelectProps {
  id: string;
  /** "" = nothing chosen yet. */
  value: string;
  onChange: (district: string) => void;
}

/** Dropdown with Kerala's 14 districts (names in the page's language). */
export function DistrictSelect({ id, value, onChange }: DistrictSelectProps) {
  const t = useTranslations("Form.district");
  const tDistricts = useTranslations("Districts");
  return (
    <select
      id={id}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="h-10 w-full rounded-lg border bg-background px-3 text-sm focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
    >
      <option value="">{t("choose")}</option>
      {KERALA_DISTRICTS.map((name) => (
        <option key={name} value={name}>
          {tDistricts(name)}
        </option>
      ))}
    </select>
  );
}
