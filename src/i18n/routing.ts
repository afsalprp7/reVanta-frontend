import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["en", "ml"],
  defaultLocale: "en",
  // Every page has the language in the URL (/en/..., /ml/...): clear for users and for Google.
  localePrefix: "always",
});

export type Locale = (typeof routing.locales)[number];
