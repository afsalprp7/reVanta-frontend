"use client";

import { useEffect, type ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useAdmin } from "@/hooks/use-admin";

/**
 * Wrap an admin page with this. Not logged in as admin -> go to /admin/login.
 * The real protection is on the backend (IP check + session on every request);
 * this only decides what the screen shows.
 */
export function AdminRequired({ children }: { children: ReactNode }) {
  const { isLoading, isLoggedIn } = useAdmin();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !isLoggedIn) {
      router.replace("/admin/login");
    }
  }, [isLoading, isLoggedIn, router]);

  if (isLoading || !isLoggedIn) {
    return (
      <div className="flex justify-center py-24" role="status" aria-label="Loading">
        <Loader2 className="size-8 animate-spin text-white/80" aria-hidden />
      </div>
    );
  }

  return children;
}
