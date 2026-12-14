import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import type { Locale } from "@/lib/i18n/config";
import { getMessages } from "@/lib/i18n/messages";
import { cn } from "@/lib/utils";
import { AuthMenu } from "./auth-menu";
import { LanguageSwitch } from "./language-switch";
import { ThemeIconButton } from "./theme-toggle";
import { buttonVariants } from "./ui/button";

const navLink = "hidden whitespace-nowrap rounded-full px-3.5 py-2 text-[15px] font-bold transition-colors hover:bg-ink/10 md:block";
// Longer label, so it appears one breakpoint later than the other links.
const navLinkWide = navLink.replace("md:block", "lg:block");

export function Header({ locale }: { locale: Locale }) {
  const t = getMessages(locale);
  return (
    <header className="sticky top-0 z-40 bg-paper/90 backdrop-blur supports-[backdrop-filter]:bg-paper/75">
      <div className="mx-auto flex h-[72px] max-w-6xl items-center gap-2 px-4 sm:px-6">
        <Link href={`/${locale}`} className="mr-2 flex items-center">
          <Image src="/brand/lockup-horizontal.svg" alt={t.brand} width={135} height={28} priority className="dark:hidden" />
          <Image src="/brand/lockup-horizontal-dark.svg" alt={t.brand} width={135} height={28} priority className="hidden dark:block" />
        </Link>
        <nav className="flex items-center" aria-label={t.categories}>
          <Link href={`/${locale}?type=sale`} className={navLink}>{t.sale}</Link>
          <Link href={`/${locale}?type=rent`} className={navLink}>{t.rent}</Link>
          <Link href={`/${locale}?type=trade`} className={navLink}>{t.trade}</Link>
          <Link href={`/${locale}/stolen`} className={navLinkWide}>{t.stolenNav}</Link>
        </nav>
        <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
          <Suspense fallback={<span className="size-9" aria-hidden />}>
            <LanguageSwitch locale={locale} label={t.language} />
          </Suspense>
          <ThemeIconButton labels={{ light: t.themeLight, dark: t.themeDark }} />
          <AuthMenu locale={locale} labels={{ login: t.login, register: t.register, logout: t.logout, messages: t.messagesNav, equipment: t.equipmentNav, profile: t.navProfile, account: t.navAccount }} />
          <Link href={`/${locale}/sell`} className={cn(buttonVariants({ size: "sm" }), "hidden sm:inline-flex")}>
            {t.publish}
          </Link>
        </div>
      </div>
    </header>
  );
}
