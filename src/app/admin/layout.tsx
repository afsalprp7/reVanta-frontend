import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { AdminBackground } from "@/components/admin/admin-background";
import { Providers } from "@/components/providers";
import { fontClasses } from "@/lib/fonts";
import "../globals.css";

// The admin panel has its own layout: English only, no public header/footer,
// hidden from Google, and a "glass" design on a green background (see components/admin/glass.ts).
export const metadata: Metadata = {
  title: { default: "Admin", template: "%s · Re-Vanta Admin" },
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#1f5a24",
  width: "device-width",
  initialScale: 1,
};

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={fontClasses}>
      <body className="min-h-dvh bg-[#06200d] text-white antialiased">
        <AdminBackground />
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
