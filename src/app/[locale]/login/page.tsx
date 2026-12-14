import { notFound } from "next/navigation";
import { PageShell, PageTitle } from "@/components/page-shell";
import { AuthForm } from "@/components/auth-form";
import { isLocale } from "@/lib/i18n/config";
import { getMessages } from "@/lib/i18n/messages";

export default async function LoginPage({ params }: PageProps<"/[locale]/login">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const { name, email, password, passwordHint, login, register, noAccount, haveAccount, genericError, invalidCredentials, ...rest } = getMessages(locale);
  const t = { ...rest, name, email, password, passwordHint, login, register, noAccount, haveAccount, genericError, invalidCredentials };
  return (
    <PageShell width="auth" className="sm:py-16">
      <div className="rounded-[2rem] bg-tint-sky p-7 sm:p-9">
      <PageTitle className="text-3xl sm:text-4xl">{t.loginTitle}</PageTitle>
      <p className="mt-2 text-lg">{t.loginText}</p>
      <AuthForm mode="login" locale={locale} t={{ name, email, password, passwordHint, login, register, noAccount, haveAccount, genericError, invalidCredentials }} />
    </div>
    </PageShell>
  );
}
