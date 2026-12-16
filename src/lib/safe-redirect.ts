/**
 * Where to go after login, from a `?next=` value. Only paths on this site are allowed,
 * so a link like /login?next=https://evil.com cannot send users to a fake site
 * (open-redirect protection). Anything suspicious falls back to the home page.
 */
export function safeRedirectPath(next: string | null | undefined, fallback = "/"): string {
  if (!next || next.length > 512) return fallback;
  // Must be a single-slash path: blocks "//evil.com", "/\evil.com" and "https://…".
  if (!next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return fallback;
  // Control characters / whitespace tricks.
  if (/[\u0000-\u001F\u007F\s]/.test(next)) return fallback;
  try {
    const url = new URL(next, "https://placeholder.invalid");
    if (url.origin !== "https://placeholder.invalid") return fallback;
    // Going "back" to the login or welcome page would just bounce in a loop.
    if (url.pathname === "/login" || url.pathname === "/welcome") return fallback;
    return url.pathname + url.search + url.hash;
  } catch {
    return fallback;
  }
}
