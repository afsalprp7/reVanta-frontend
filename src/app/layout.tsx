import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Re-Vanta",
  description: "Sell your scrap to verified shops near you.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
