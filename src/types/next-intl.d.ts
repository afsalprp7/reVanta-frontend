import type { Locale } from "@/i18n/routing";
import type en from "../../messages/en.json";

// Makes t("some.key") type-checked: a wrong key is a TypeScript error.
declare module "next-intl" {
  interface AppConfig {
    Locale: Locale;
    Messages: typeof en;
  }
}
