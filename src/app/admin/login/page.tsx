import type { Metadata } from "next";
import Image from "next/image";
import bigLogo from "@/assets/brand/logo-mark-large.png";
import mark from "@/assets/brand/logo-mark.png";
import { AdminLoginForm } from "@/components/admin/admin-login-form";
import { glassCard } from "@/components/admin/glass";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Login" };

/** Admin login. The green background comes from the admin layout; the big logo picture is only on this page. */
export default function AdminLoginPage() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-4 py-12">
      {/* Big, sharp logo behind the card (decoration only) */}
      <Image
        src={bigLogo}
        alt=""
        aria-hidden
        sizes="(max-width: 768px) 130vw, 760px"
        preload
        className="pointer-events-none fixed top-1/2 left-1/2 -z-10 w-[min(130vw,760px)] max-w-none -translate-x-1/2 -translate-y-1/2 opacity-90"
      />

      {/* Logo tile (glass, like an app icon) + title */}
      <div className="mb-6 flex flex-col items-center gap-3">
        <span className="flex size-20 items-center justify-center rounded-[1.6rem] border border-white/30 bg-white/15 shadow-xl shadow-black/30 backdrop-blur-md">
          <Image src={mark} alt="" sizes="64px" preload className="size-16" />
        </span>
        <span className="text-xl font-bold drop-shadow-md">
          Re-Vanta <span className="font-medium text-white/75">Admin</span>
        </span>
      </div>

      <div className={cn(glassCard, "w-full max-w-sm p-6 sm:p-8")}>
        <AdminLoginForm />
      </div>

      <p className="mt-6 rounded-full border border-white/20 bg-black/20 px-3 py-1 text-xs text-white/80 backdrop-blur-md">Authorised Re-Vanta team members only.</p>
    </main>
  );
}
