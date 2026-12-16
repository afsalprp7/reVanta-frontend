import type { Metadata, Viewport } from "next";
import { Noto_Sans_Malayalam, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

// next/font downloads the fonts at build time and serves them from our own
// domain: no request to Google from the user's browser, and no layout shift.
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

export const metadata: Metadata = {
  title: "Re-Vanta",
  description: "Sell your scrap to verified shops near you.",
};

export const viewport: Viewport = {
  themeColor: "#1f5a24",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${jakarta.variable} ${malayalam.variable}`}>
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
