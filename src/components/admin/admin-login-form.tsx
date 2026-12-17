"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { REGEXP_ONLY_DIGITS } from "input-otp";
import { ArrowLeft, Loader2, Mail, ShieldAlert } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { Label } from "@/components/ui/label";
import { useAdmin } from "@/hooks/use-admin";
import { adminAuthApi, ADMIN_QUERY_KEY } from "@/lib/api/admin-auth";
import { ApiError } from "@/lib/api/client";
import { cn } from "@/lib/utils";
import { glassButton, glassCodeBox, glassInput } from "./glass";

/** Turns a backend error into a message for the admin. */
function errorMessage(error: unknown): string {
  if (!(error instanceof ApiError)) {
    return "Something went wrong. Please try again.";
  }
  switch (error.code) {
    case "INVALID_CREDENTIALS":
      return "Wrong email or password.";
    case "ACCOUNT_LOCKED":
      return error.message; // "Too many wrong passwords. Try again in 15 minutes."
    case "INVALID_OTP":
      return "That code is wrong or has expired.";
    case "TOO_MANY_REQUESTS":
      return "Too many attempts. Please wait a few minutes.";
    case "IP_NOT_ALLOWED":
      return "Admin login is not allowed from this network.";
    case "NETWORK_ERROR":
    case "TIMEOUT":
      return "Could not reach the server. Check your connection.";
    default:
      return "Something went wrong. Please try again.";
  }
}

export function AdminLoginForm() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { isLoggedIn, ipBlocked } = useAdmin();

  const [step, setStep] = useState<"password" | "code">("password");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);

  // Already logged in? Go to the admin home.
  useEffect(() => {
    if (isLoggedIn) {
      router.replace("/admin");
    }
  }, [isLoggedIn, router]);

  const login = useMutation({
    mutationFn: () => adminAuthApi.login(email.trim().toLowerCase(), password),
    onSuccess: () => {
      setPassword(""); // don't keep the password in memory longer than needed
      setError(null);
      setStep("code");
    },
    onError: (err) => setError(errorMessage(err)),
  });

  const verify = useMutation({
    mutationFn: (value: string) => adminAuthApi.verifyCode(email.trim().toLowerCase(), value),
    onSuccess: ({ admin }) => {
      // Saving the admin makes isLoggedIn true, and the effect above goes to /admin.
      queryClient.setQueryData(ADMIN_QUERY_KEY, { admin, ipBlocked: false });
    },
    onError: (err) => {
      setCode("");
      setError(errorMessage(err));
    },
  });

  const handlePasswordSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!email.trim() || !password) {
      setError("Enter your email and password.");
      return;
    }
    login.mutate();
  };

  const submitCode = (value: string) => {
    if (value.length === 6 && !verify.isPending) {
      verify.mutate(value);
    }
  };

  // This network is not allowed: don't even show the form.
  if (ipBlocked) {
    return (
      <div className="space-y-3 text-center">
        <span className="mx-auto inline-flex size-12 items-center justify-center rounded-full border border-red-300/40 bg-red-400/20 text-red-100">
          <ShieldAlert className="size-6" aria-hidden />
        </span>
        <h1 className="text-xl font-bold">Access denied</h1>
        <p className="text-sm text-white/70">
          Admin login is not allowed from this network. Ask a super admin to add your IP address.
        </p>
      </div>
    );
  }

  const errorBox = error && (
    <p role="alert" className="rounded-lg border border-red-300/30 bg-red-500/20 px-3 py-2 text-sm font-medium text-red-50">
      {error}
    </p>
  );

  if (step === "password") {
    return (
      <form onSubmit={handlePasswordSubmit} noValidate className="space-y-5">
        <header className="space-y-1 text-center">
          <h1 className="text-2xl font-bold tracking-tight">Admin login</h1>
          <p className="text-sm text-white/70">For the Re-Vanta team only.</p>
        </header>

        <div className="space-y-2">
          <Label htmlFor="admin-email" className="text-white/90">Email</Label>
          <Input
            id="admin-email"
            type="email"
            autoComplete="username"
            autoFocus
            placeholder="you@example.com"
            className={glassInput}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            maxLength={254}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="admin-password" className="text-white/90">Password</Label>
          <Input
            id="admin-password"
            type="password"
            autoComplete="current-password"
            placeholder="••••••••••••"
            className={glassInput}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            maxLength={200}
          />
        </div>

        {errorBox}

        <Button type="submit" size="lg" className={cn(glassButton, "w-full")} disabled={login.isPending}>
          {login.isPending ? (
            <>
              <Loader2 className="animate-spin" aria-hidden /> Checking…
            </>
          ) : (
            "Continue"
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
        <span className="mx-auto inline-flex size-12 items-center justify-center rounded-full border border-white/30 bg-white/15 text-white">
          <Mail className="size-6" aria-hidden />
        </span>
        <h1 className="text-2xl font-bold tracking-tight">Check your email</h1>
        <p className="text-sm text-white/70">
          We sent a 6-digit code to <span className="font-medium break-words text-white">{email}</span>
        </p>
        <button
          type="button"
          onClick={() => {
            setStep("password");
            setCode("");
            setError(null);
          }}
          className="inline-flex items-center gap-1 text-sm font-medium text-white/85 underline-offset-4 hover:text-white hover:underline"
        >
          <ArrowLeft className="size-3.5" aria-hidden /> Back
        </button>
      </header>

      <InputOTP
        maxLength={6}
        pattern={REGEXP_ONLY_DIGITS}
        inputMode="numeric"
        autoComplete="one-time-code"
        autoFocus
        value={code}
        onChange={(value) => {
          setCode(value);
          setError(null);
        }}
        onComplete={submitCode}
        disabled={verify.isPending}
        containerClassName="justify-center"
        aria-label="6-digit code"
      >
        <InputOTPGroup className="gap-2">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <InputOTPSlot
              key={i}
              index={i}
              className={glassCodeBox}
            />
          ))}
        </InputOTPGroup>
      </InputOTP>

      <div className="text-center">{errorBox}</div>

      <Button type="submit" size="lg" className={cn(glassButton, "w-full")} disabled={verify.isPending || code.length !== 6}>
        {verify.isPending ? (
          <>
            <Loader2 className="animate-spin" aria-hidden /> Verifying…
          </>
        ) : (
          "Verify"
        )}
      </Button>
    </form>
  );
}
