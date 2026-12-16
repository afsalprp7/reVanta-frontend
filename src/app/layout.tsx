import "./globals.css";

// The real <html>/<body> live in app/[locale]/layout.tsx (so <html lang> matches the
// language). The English-only admin panel will get its own layout under app/admin.
export default function RootLayout({ children }: LayoutProps<"/">) {
  return children;
}
