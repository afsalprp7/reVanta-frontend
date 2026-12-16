"use client";

import { useEffect, useId, useState, type FormEvent } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ArrowRight, Loader2, Recycle, Store, Truck } from "lucide-react";
import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useUser } from "@/hooks/use-user";
import { useRouter } from "@/i18n/navigation";
import { authApi, ME_QUERY_KEY, type WelcomeChoice } from "@/lib/api/auth";
import { ApiError } from "@/lib/api/client";
import { safeRedirectPath } from "@/lib/safe-redirect";
import { cn } from "@/lib/utils";

const CHOICES = [
  { value: "SELL", icon: Recycle },
  { value: "LOCAL_SHOP", icon: Store },
  { value: "WHOLESALER", icon: Truck },
] as const;

type ErrorKey = "nameShort" | "nameInvalid" | "choice" | "network" | "generic";

/** Same rule as the backend: no < > and no hidden control characters. */
function checkName(name: string): ErrorKey | null {
  if (name.length < 2) {
    return "nameShort";
  }
  if (/[<>\u0000-\u001F\u007F‪-‮⁦-⁩]/.test(name)) {
    return "nameInvalid";
  }
  return null;
}

export function WelcomeForm() {
  const t = useTranslations("Welcome");
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const { needsWelcome } = useUser();
  const nameId = useId();
  const errorId = useId();

  const [name, setName] = useState("");
  const [choice, setChoice] = useState<WelcomeChoice | null>(null);
  const [error, setError] = useState<ErrorKey | null>(null);

  const goNext = safeRedirectPath(searchParams.get("next"));

  // Already finished the welcome step (or just finished it)? Move on.
  useEffect(() => {
    if (!needsWelcome) {
      router.replace(goNext);
    }
  }, [needsWelcome, goNext, router]);

  const save = useMutation({
    mutationFn: (data: { name: string; choice: WelcomeChoice }) => authApi.saveWelcome(data.name, data.choice),
    onSuccess: (session) => {
      // Updating the user makes needsWelcome false, and the effect above moves on.
      queryClient.setQueryData(ME_QUERY_KEY, session);
    },
    onError: (err) => {
      if (err instanceof ApiError && err.status === 409) {
        // Already done in another tab: just reload the user.
        queryClient.invalidateQueries({ queryKey: ME_QUERY_KEY });
        return;
      }
      if (err instanceof ApiError && (err.code === "NETWORK_ERROR" || err.code === "TIMEOUT")) {
        setError("network");
        return;
      }
      if (err instanceof ApiError && err.code === "VALIDATION_ERROR") {
        setError("nameInvalid");
        return;
      }
      setError("generic");
    },
  });

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleanName = name.trim().replace(/\s+/g, " ");

    const nameError = checkName(cleanName);
    if (nameError) {
      setError(nameError);
      return;
    }
    if (!choice) {
      setError("choice");
      return;
    }

    setError(null);
    save.mutate({ name: cleanName, choice });
  };

  const nameHasError = error === "nameShort" || error === "nameInvalid";

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      <header className="space-y-2 text-center">
        <h1 className="text-2xl font-bold tracking-tight">{t("title")}</h1>
        <p className="text-sm text-muted-foreground">{t("subtitle")}</p>
      </header>

      <div className="space-y-2">
        <Label htmlFor={nameId}>{t("nameLabel")}</Label>
        <Input
          id={nameId}
          name="name"
          autoComplete="name"
          autoFocus
          maxLength={80}
          placeholder={t("namePlaceholder")}
          value={name}
          onChange={(e) => setName(e.target.value)}
          aria-invalid={nameHasError ? true : undefined}
          aria-describedby={nameHasError ? errorId : undefined}
        />
      </div>

      <fieldset className="space-y-3">
        <legend className="mb-3 text-sm font-medium">{t("choiceLabel")}</legend>
        {CHOICES.map(({ value, icon: Icon }) => {
          const selected = choice === value;
          return (
            <label
              key={value}
              className={cn(
                "flex cursor-pointer items-start gap-3 rounded-xl border bg-card p-4 transition-colors",
                "has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring",
                selected ? "border-primary bg-secondary" : "hover:border-primary/40",
              )}
            >
              {/* A real radio button (works with keyboard and screen readers), visually hidden. */}
              <input
                type="radio"
                name="choice"
                value={value}
                checked={selected}
                onChange={() => {
                  setChoice(value);
                  if (error === "choice") {
                    setError(null);
                  }
                }}
                className="sr-only"
              />
              <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-lg bg-secondary text-primary">
                <Icon className="size-5" aria-hidden />
              </span>
              <span className="space-y-0.5">
                <span className="block font-semibold">{t(`choices.${value}.title`)}</span>
                <span className="block text-sm text-muted-foreground">{t(`choices.${value}.text`)}</span>
              </span>
            </label>
          );
        })}
      </fieldset>

      {error && (
        <p id={errorId} role="alert" className="text-sm font-medium text-destructive">
          {t(`errors.${error}`)}
        </p>
      )}

      <Button type="submit" size="lg" className="w-full" disabled={save.isPending}>
        {save.isPending ? (
          <>
            <Loader2 className="animate-spin" aria-hidden /> {t("saving")}
          </>
        ) : (
          <>
            {t("continue")} <ArrowRight data-icon="inline-end" />
          </>
        )}
      </Button>
    </form>
  );
}
