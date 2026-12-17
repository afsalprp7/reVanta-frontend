"use client";

import Image from "next/image";
import { LogOut } from "lucide-react";
import mark from "@/assets/brand/logo-mark.png";
import { Button } from "@/components/ui/button";
import { useAdmin } from "@/hooks/use-admin";
import { useAdminLogout } from "@/hooks/use-admin-logout";
import { cn } from "@/lib/utils";
import { glassButtonQuiet } from "./glass";

// "SUPER_ADMIN" -> "Super admin"
const ROLE_NAMES = { SUPER_ADMIN: "Super admin", VERIFIER: "Verifier", SUPPORT: "Support" } as const;

/** Top bar of the admin panel (glass): logo, admin's name and role, Log out. */
export function AdminHeader() {
  const { admin } = useAdmin();
  const logout = useAdminLogout();

  // First letter of the name, for the round avatar.
  const initial = admin ? admin.name.trim().charAt(0).toUpperCase() : "";

  return (
    <header className="sticky top-0 z-40 border-b border-white/15 bg-white/[0.06] backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-2.5">
          <span className="flex size-10 items-center justify-center rounded-xl border border-white/25 bg-white/15">
            <Image src={mark} alt="" sizes="32px" className="size-8" />
          </span>
          <span className="font-bold">
            Re-Vanta <span className="font-medium text-white/70">Admin</span>
          </span>
        </div>

        {admin && (
          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2.5 sm:flex">
              <span className="flex size-9 items-center justify-center rounded-full border border-white/30 bg-white/20 text-sm font-bold">
                {initial}
              </span>
              <div className="leading-tight">
                <p className="text-sm font-semibold">{admin.name}</p>
                <p className="text-xs text-white/65">{ROLE_NAMES[admin.role]}</p>
              </div>
            </div>
            <Button className={cn(glassButtonQuiet, "h-10")} onClick={() => logout.mutate()} disabled={logout.isPending}>
              <LogOut aria-hidden /> {logout.isPending ? "Logging out…" : "Log out"}
            </Button>
          </div>
        )}
      </div>
    </header>
  );
}
