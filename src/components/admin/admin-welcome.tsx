"use client";

import { Flag, Inbox, Store, Users } from "lucide-react";
import { useAdmin } from "@/hooks/use-admin";
import { cn } from "@/lib/utils";
import { glassCard, glassTile } from "./glass";

// The dashboard tiles. Real numbers come when each feature is built.
const TILES = [
  { label: "Shops to verify", icon: Store },
  { label: "Join requests", icon: Inbox },
  { label: "Users", icon: Users },
  { label: "Reports", icon: Flag },
] as const;

/** Admin home: greeting + dashboard tiles (placeholders for now). */
export function AdminWelcome() {
  const { admin } = useAdmin();

  return (
    <div className="space-y-6">
      <section className={cn(glassCard, "p-6 sm:p-8")}>
        <p className="text-sm font-medium tracking-wide text-white/65 uppercase">Dashboard</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight sm:text-4xl">Welcome, {admin?.name}</h1>
        <p className="mt-2 max-w-xl text-white/70">
          This is your control room for Re-Vanta. Shop verification, join requests, users and reports will appear here
          as they are built.
        </p>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {TILES.map(({ label, icon: Icon }) => (
          <div key={label} className={cn(glassTile, "p-5")}>
            <div className="flex items-center justify-between">
              <span className="flex size-11 items-center justify-center rounded-xl border border-white/25 bg-white/15">
                <Icon className="size-5" aria-hidden />
              </span>
              <span className="rounded-full border border-white/20 bg-white/10 px-2.5 py-0.5 text-[11px] font-medium text-white/75">
                Coming soon
              </span>
            </div>
            <p className="mt-5 text-3xl font-bold">—</p>
            <p className="mt-1 text-sm text-white/70">{label}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
