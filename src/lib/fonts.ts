import { Noto_Sans_Malayalam, Plus_Jakarta_Sans } from "next/font/google";

// The website's fonts. Used by both layouts: the public site and the admin panel.
// next/font downloads them at build time and serves them from our own domain:
// no request to Google from the user's browser, and no layout shift.

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

const malayalam = Noto_Sans_Malayalam({
  subsets: ["malayalam"],
  variable: "--font-malayalam",
  display: "swap",
});

/** Put this on the <html> tag. */
export const fontClasses = `${jakarta.variable} ${malayalam.variable}`;
