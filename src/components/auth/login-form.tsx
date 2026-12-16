"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, ArrowRight, Loader2, Mail } from "lucide-react";
import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { REGEXP_ONLY_DIGITS } from "input-otp";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { Label } from "@/components/ui/label";
import { useUser } from "@/hooks/use-user";
import { useRouter } from "@/i18n/navigation";
import { authApi, ME_QUERY_KEY } from "@/lib/api/auth";
import { ApiError } from "@/lib/api/client";
import { safeRedirectPath } from "@/lib/safe-redirect";

const CODE_LENGTH = 6;
const RESEND_COOLDOWN_SECONDS = 45;
const emailSchema = z.string().trim().toLowerCase().pipe(z.email().max(254));

type ErrorKey = "invalidEmail" | "invalidCode" | "tooMany" | "suspended" | "network" | "generic";

/** Maps backend error codes to friendly, translated messages. Never shows raw server text. */
const errorKey = (error: unknown): ErrorKey => {
  if (!(error instanceof ApiError)) return "generic";
  switch (error.code) {
    case "VALIDATION_ERROR":
      return "invalidEmail";
    case "INVALID_OTP":
      return "invalidCode";
    case "TOO_MANY_REQUESTS":
      return "tooMany";
    case "ACCOUNT_SUSPENDED":
      return "suspended";
    case "NETWORK_ERROR":
    case "TIMEOUT":
      return "network";
    default:
      return "generic";
  }
};

export function LoginForm() {
  const t = useTranslations("Login");
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const ids = { email: useId(), code: useId(), error: useId(), status: useId() };

  const [step, setStep] = useState<"email" | "code">("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState<ErrorKey | null>(null);
  const [notice, setNotice] = useState<"resent" | null>(null);
  const [cooldown, setCooldown] = useState(0);
  const emailRef = useRef<HTMLInputElement>(null);
  const { isLoggedIn, needsWelcome } = useUser();
  const goNext = safeRedirectPath(searchParams.get("next"));

  // Logged in (just now, or already before opening this page)? Leave the login page.
  // New users see the welcome screen first.
  useEffect(() => {
    if (!isLoggedIn) {
      return;
    }
    if (needsWelcome) {
      router.replace(`/welcome?next=${encodeURIComponent(goNext)}`);
    } else {
      router.replace(goNext);
    }
  }, [isLoggedIn, needsWelcome, goNext, router]);

  // Resend countdown, one tick per second.
  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const requestCode = useMutation({
    mutationFn: (address: string) => authApi.requestCode(address),
    onSuccess: () => {
      setCode("");
      setError(null);
      setCooldown(RESEND_COOLDOWN_SECONDS);
      setStep("code");
    },
    onError: (err) => setError(errorKey(err)),
  });

  const verifyCode = useMutation({
    mutationFn: (value: string) => authApi.verifyCode(email, value),
    onSuccess: (session) => {
      // Saving the user makes isLoggedIn true, and the effect above moves on.
      queryClient.setQueryData(ME_QUERY_KEY, session);
    },
    onError: (err) => {
      setCode("");
      setError(errorKey(err));
    },
  });

  const onEmailSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setNotice(null);
    const parsed = emailSchema.safeParse(email);
    if (!parsed.success) {
      setError("invalidEmail");
      emailRef.current?.focus();
      return;
    }
    setEmail(parsed.data);
    requestCode.mutate(parsed.data);
  };

  const submitCode = (value: string) => {
    if (value.length !== CODE_LENGTH || verifyCode.isPending) return;
    setNotice(null);
    verifyCode.mutate(value);
  };

  const resend = () => {
    setNotice(null);
    requestCode.mutate(email, { onSuccess: () => setNotice("resent") });
  };

  const changeEmail = () => {
    setStep("email");
    setError(null);
    setNotice(null);
    setCode("");
  };

  const errorMessage = error && (
    <p id={ids.error} role="alert" className="text-sm font-medium text-destructive">
      {t(`errors.${error}`)}
    </p>
  );

  if (step === "email") {
    return (
      <form onSubmit={onEmailSubmit} noValidate className="space-y-5">
        <header className="space-y-2 text-center">
          <h1 className="text-2xl font-bold tracking-tight">{t("title")}</h1>
          <p className="text-sm text-pretty text-muted-foreground">{t("subtitle")}</p>
        </header>

        <div className="space-y-2">
          <Label htmlFor={ids.email}>{t("emailLabel")}</Label>
          <Input
            ref={emailRef}
            id={ids.email}
            type="email"
            name="email"
            inputMode="email"
            autoComplete="email"
            autoCapitalize="none"
            spellCheck={false}
            autoFocus
            required
            maxLength={254}
            placeholder={t("emailPlaceholder")}
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (error) setError(null);
            }}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? ids.error : undefined}
          />
          {errorMessage}
        </div>

        <Button type="submit" size="lg" className="w-full" disabled={requestCode.isPending}>
          {requestCode.isPending ? (
            <>
              <Loader2 className="animate-spin" aria-hidden /> {t("sending")}
            </>
          ) : (
            <>
              {t("sendCode")} <ArrowRight data-icon="inline-end" />
            </>
          )}
        </Button>
      </form>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submitCode(code);
      }}
      noValidate
      className="space-y-5"
    >
      <header className="space-y-2 text-center">
        <span className="mx-auto mb-1 inline-flex size-12 items-center justify-center rounded-full bg-secondary text-primary">
          <Mail className="size-6" aria-hidden />
        </span>
        <h1 className="text-2xl font-bold tracking-tight">{t("codeTitle")}</h1>
        <p className="text-sm text-pretty text-muted-foreground">
          {t.rich("codeSent", {
            email,
            // The address is rendered as plain text by React (never as HTML).
            b: (chunks) => <span className="font-medium break-words text-foreground">{chunks}</span>,
          })}
        </p>
        <button
          type="button"
          onClick={changeEmail}
          className="inline-flex items-center gap-1 text-sm font-medium text-primary underline-offset-4 hover:underline"
        >
          <ArrowLeft className="size-3.5" aria-hidden /> {t("changeEmail")}
        </button>
      </header>

      <div className="space-y-2">
        <Label htmlFor={ids.code} className="sr-only">
          {t("codeLabel")}
        </Label>
        <InputOTP
          id={ids.code}
          name="code"
          maxLength={CODE_LENGTH}
          pattern={REGEXP_ONLY_DIGITS}
          inputMode="numeric"
          autoComplete="one-time-code"
          autoFocus
          value={code}
          onChange={(value) => {
            setCode(value);
            if (error) setError(null);
          }}
          onComplete={submitCode}
          disabled={verifyCode.isPending}
          containerClassName="justify-center"
          aria-label={t("codeLabel")}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? ids.error : undefined}
        >
          <InputOTPGroup className="gap-2">
            {Array.from({ length: CODE_LENGTH }, (_, i) => (
              <InputOTPSlot
                key={i}
                index={i}
                aria-invalid={error ? true : undefined}
                className="size-11 rounded-lg border bg-card text-lg font-semibold first:rounded-lg sm:size-12"
              />
            ))}
          </InputOTPGroup>
        </InputOTP>
        <div className="text-center">{errorMessage}</div>
      </div>

      <Button type="submit" size="lg" className="w-full" disabled={verifyCode.isPending || code.length !== CODE_LENGTH}>
        {verifyCode.isPending ? (
          <>
            <Loader2 className="animate-spin" aria-hidden /> {t("verifying")}
          </>
        ) : (
          t("verify")
        )}
      </Button>

      <div className="space-y-1 text-center text-sm text-muted-foreground">
        <p id={ids.status} aria-live="polite">
          {notice === "resent" && t("resent")}
        </p>
        {cooldown > 0 ? (
          <p>{t("resendIn", { seconds: cooldown })}</p>
        ) : (
          <Button type="button" variant="link" onClick={resend} disabled={requestCode.isPending}>
            {t("resend")}
          </Button>
        )}
        <p>{t("spamHint")}</p>
      </div>
    </form>
  );
}
