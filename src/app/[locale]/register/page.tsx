import { notFound } from "next/navigation";
import { AuthForm } from "@/components/auth-form";
import { isLocale } from "@/lib/i18n/config";
import { getMessages } from "@/lib/i18n/messages";

export default async function RegisterPage({ params }: PageProps<"/[locale]/register">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const { name, email, password, passwordHint, login, register, noAccount, haveAccount, genericError, invalidCredentials, ...rest } = getMessages(locale);
  const t = { ...rest, name, email, password, passwordHint, login, register, noAccount, haveAccount, genericError, invalidCredentials };
  return (
    <div className="mx-auto w-full max-w-md px-4 py-10 sm:py-16">
      <div className="rounded-[2rem] bg-tint-sky p-7 sm:p-9">
      <h1 className="font-display text-3xl font-extrabold tracking-[-0.03em]">{t.registerTitle}</h1>
      <p className="mt-2 text-lg">{t.registerText}</p>
      <AuthForm mode="register" locale={locale} t={{ name, email, password, passwordHint, login, register, noAccount, haveAccount, genericError, invalidCredentials }} />
    </div>
    </div>
  );
}
