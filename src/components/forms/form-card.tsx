import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface FormCardProps {
  icon: ReactNode;
  title: string;
  text: string;
  /** Optional small thing next to the title, e.g. a badge. */
  aside?: ReactNode;
  children: ReactNode;
  className?: string;
}

/** A white box with an icon, a title and a short line of help. Used for each part of a form page. */
export function FormCard({ icon, title, text, aside, children, className }: FormCardProps) {
  return (
    <section className={cn("rounded-2xl border bg-card shadow-sm", className)}>
      <header className="flex items-start gap-3 border-b px-5 py-4">
        <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg bg-secondary text-primary">{icon}</span>
        <div className="min-w-0 flex-1">
          {/* Title, with the optional badge on the same line */}
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
            <h2 className="font-semibold">{title}</h2>
            {aside}
          </div>
          <p className="text-sm text-muted-foreground">{text}</p>
        </div>
      </header>
      {children}
    </section>
  );
}
