"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { signIn, signUp } from "@/lib/auth-client";
import type { Messages } from "@/lib/i18n/messages";

// Only plain strings cross the server/client boundary (Messages also holds functions).
type Labels = Pick<Messages, "name" | "email" | "password" | "passwordHint" | "login" | "register" | "noAccount" | "haveAccount" | "genericError" | "invalidCredentials">;
type Props = { mode: "login" | "register"; locale: string; t: Labels };

const inputClass =
  "h-12 w-full rounded-control border border-line bg-surface px-3.5 text-base outline-none transition-shadow focus:border-ink focus:ring-2 focus:ring-accent/70";

export function AuthForm({ mode, locale, t }: Props) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const isRegister = mode === "register";

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setPending(true);
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email"));
    const password = String(form.get("password"));
    const result = isRegister
      ? await signUp.email({ email, password, name: String(form.get("name")) })
      : await signIn.email({ email, password });
    setPending(false);
    if (result.error) {
      setError(isRegister ? result.error.message ?? t.genericError : t.invalidCredentials);
      return;
    }
    router.push(`/${locale}`);
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="mt-8 space-y-4" noValidate={false}>
      {isRegister && (
        <label className="block text-sm font-medium">
          {t.name}
          <input name="name" required autoComplete="name" maxLength={100} className={`${inputClass} mt-1.5`} />
        </label>
      )}
      <label className="block text-sm font-medium">
        {t.email}
        <input name="email" type="email" required autoComplete="email" className={`${inputClass} mt-1.5`} />
      </label>
      <label className="block text-sm font-medium">
        {t.password}
        <input
          name="password"
          type="password"
          required
          minLength={8}
          maxLength={128}
          autoComplete={isRegister ? "new-password" : "current-password"}
          className={`${inputClass} mt-1.5`}
        />
        {isRegister && <span className="mt-1 block text-xs font-normal text-muted">{t.passwordHint}</span>}
      </label>
      <p role="alert" className="min-h-5 text-sm text-danger">{error}</p>
      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? "…" : isRegister ? t.register : t.login}
      </Button>
      <p className="text-center text-sm text-muted">
        {isRegister ? t.haveAccount : t.noAccount}{" "}
        <Link href={`/${locale}/${isRegister ? "login" : "register"}`} className="font-medium text-ink underline underline-offset-4">
          {isRegister ? t.login : t.register}
        </Link>
      </p>
    </form>
  );
}
