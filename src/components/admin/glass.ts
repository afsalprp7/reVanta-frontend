/*
 * Glassmorphism styles for the admin panel (the public website keeps its simple design).
 *
 * The "glass" recipe:
 *   bg-white/10        -> see-through (only 10% white)
 *   backdrop-blur-md   -> slightly blurs what is behind it, like frosted glass
 *   border-white/25    -> thin bright edge, like the rim of a glass sheet
 *   shadow             -> lifts it off the background
 * Text on glass is white, because the background is dark green.
 */

/** Big glass panels: login card, dashboard cards. */
export const glassCard =
  "rounded-3xl border border-white/25 bg-white/10 shadow-2xl shadow-black/25 backdrop-blur-md backdrop-saturate-150";

/** Small glass tiles: dashboard numbers. */
export const glassTile =
  "rounded-2xl border border-white/20 bg-white/[0.07] shadow-lg shadow-black/20 backdrop-blur-md transition-colors hover:bg-white/[0.12]";

/** Text boxes (email, password). */
export const glassInput =
  "h-11 rounded-xl border-white/25 bg-white/10 text-white placeholder:text-white/45 backdrop-blur-sm " +
  "focus-visible:border-white/60 focus-visible:ring-white/25 md:h-11";

/** Main button: brighter glass with a light-green glow. */
export const glassButton =
  "h-11 rounded-xl border border-white/35 bg-white/25 text-white shadow-lg shadow-[#7cb040]/20 backdrop-blur-md " +
  "hover:bg-white/35 focus-visible:ring-white/40 disabled:opacity-50";

/** Second button (Log out, Back): quieter glass. */
export const glassButtonQuiet =
  "rounded-xl border border-white/25 bg-white/10 text-white backdrop-blur-md hover:bg-white/20 focus-visible:ring-white/40";

/** The 6 code boxes. */
export const glassCodeBox =
  "size-11 rounded-xl border border-white/25 bg-white/10 text-lg font-semibold text-white backdrop-blur-sm first:rounded-xl " +
  "data-[active=true]:border-white/70 data-[active=true]:ring-white/30 sm:size-12";
