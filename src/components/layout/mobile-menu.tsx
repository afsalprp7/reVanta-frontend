"use client";

import { Menu } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { LanguageSwitcher } from "@/components/language-switcher";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { LOGIN_HREF, NAV_ITEMS } from "./nav-items";

/** Phone/tablet menu: slides in from the right. Hidden on desktop (md+). */
export function MobileMenu() {
  const t = useTranslations("Nav");
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="md:hidden" aria-label={t("openMenu")}>
          <Menu className="size-6" />
        </Button>
      </SheetTrigger>
      <SheetContent side="right" closeLabel={t("closeMenu")} className="w-[85%] gap-0 p-0">
        <SheetHeader className="border-b px-5 py-4">
          <SheetTitle>{t("menu")}</SheetTitle>
          <SheetDescription className="sr-only">{t("menuDescription")}</SheetDescription>
        </SheetHeader>

        <nav aria-label={t("menu")} className="flex flex-col p-3">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={close}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "rounded-lg px-3 py-3 text-base font-medium transition-colors",
                  active ? "bg-secondary text-secondary-foreground" : "hover:bg-muted",
                )}
              >
                {t(item.key)}
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto space-y-4 border-t p-5">
          <Button asChild size="lg" className="w-full">
            <Link href={LOGIN_HREF} onClick={close}>
              {t("login")}
            </Link>
          </Button>
          <LanguageSwitcher className="justify-center" />
        </div>
      </SheetContent>
    </Sheet>
  );
}
