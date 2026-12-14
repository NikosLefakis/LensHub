import Image from "next/image";
import Link from "next/link";
import type { Locale } from "@/lib/i18n/config";
import { getMessages } from "@/lib/i18n/messages";
import { AuthMenu } from "./auth-menu";
import { LanguageSwitch } from "./language-switch";

export function Header({ locale }: { locale: Locale }) {
  const t = getMessages(locale);
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper/90 backdrop-blur supports-[backdrop-filter]:bg-paper/75">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4 sm:px-6">
        <Link href={`/${locale}`} aria-label={t.brand} className="flex items-center">
          <Image src="/brand/lockup-horizontal.svg" alt={t.brand} width={135} height={28} priority />
        </Link>
        <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
          <LanguageSwitch locale={locale} label={t.language} />
          <AuthMenu locale={locale} labels={{ login: t.login, register: t.register, logout: t.logout }} />
        </div>
      </div>
    </header>
  );
}
