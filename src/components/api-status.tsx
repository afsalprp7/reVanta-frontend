"use client";

import { useQuery } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { api } from "@/lib/api/client";
import type { HealthData } from "@/lib/api/types";
import { cn } from "@/lib/utils";

// Temporary (F6): proves the frontend can reach the backend. Removed in F7.
export function ApiStatus() {
  const t = useTranslations("ApiStatus");
  const { data, isPending, isError } = useQuery({
    queryKey: ["health"],
    queryFn: ({ signal }) => api.get<HealthData>("/health", { signal }),
    retry: false,
  });

  const state = isPending ? "checking" : isError ? "down" : data?.database === "up" ? "up" : "down";

  return (
    <p role="status" className="inline-flex items-center gap-2 rounded-full border bg-card px-3 py-1.5 text-sm">
      <span
        aria-hidden
        className={cn(
          "size-2.5 rounded-full",
          state === "up" && "bg-accent",
          state === "down" && "bg-destructive",
          state === "checking" && "animate-pulse bg-muted-foreground",
        )}
      />
      {t(state)}
    </p>
  );
}
