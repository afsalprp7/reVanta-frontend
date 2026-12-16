import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

// Runs before every page: sends "/" to "/en" or "/ml" (based on the browser
// language, or the language the user picked last time) and remembers the choice.
export default createMiddleware(routing);

export const config = {
  // Skip Next.js internals, files with an extension (images, favicon …) and the
  // English-only admin panel (added later).
  matcher: ["/((?!api|admin|_next|_vercel|.*\\..*).*)"],
};
