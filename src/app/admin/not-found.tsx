import Link from "next/link";
import { glassButton, glassCard } from "@/components/admin/glass";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function AdminNotFound() {
  return (
    <main className="flex min-h-dvh items-center justify-center px-4">
      <div
        className={cn(
          glassCard,
          "flex w-full max-w-sm flex-col items-center p-8 text-center",
        )}
      >
        <p className="text-6xl font-extrabold">404</p>
        <h1 className="mt-3 text-xl font-bold">Page not found</h1>
        <Button asChild className={cn(glassButton, "mt-6 px-6")}>
          <Link href="/admin">Back to admin</Link>
        </Button>
      </div>
    </main>
  );
}
