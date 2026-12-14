import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import type { Locale } from "@/lib/i18n/config";
import { getMessages } from "@/lib/i18n/messages";
import { FooterLanguage } from "./footer-language";
import { ThemeToggle } from "./theme-toggle";

const linkClass = "rounded-md py-1 font-medium hover:underline hover:underline-offset-4";

export function Footer({ locale }: { locale: Locale }) {
  const t = getMessages(locale);
  const columns = [
    { title: t.footerExplore, links: [[`/${locale}?type=sale`, t.sale], [`/${locale}?type=rent`, t.rent], [`/${locale}?type=trade`, t.trade]] },
    { title: t.footerAccount, links: [[`/${locale}/sell`, t.publish], [`/${locale}/equipment`, t.equipmentNav], [`/${locale}/messages`, t.messagesNav]] },
    { title: t.footerSafety, links: [[`/${locale}/stolen`, t.stolenNav]] },
  ];
  return (
    <footer className="border-t border-line">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div>
          <Link href={`/${locale}`} aria-label={t.brand}>
            <Image src="/brand/lockup-horizontal.svg" alt="" width={135} height={28} className="dark:hidden" />
            <Image src="/brand/lockup-horizontal-dark.svg" alt="" width={135} height={28} className="hidden dark:block" />
          </Link>
          <p className="mt-4 max-w-xs text-sm text-muted">{t.footer}</p>
        </div>
        {columns.map((column) => (
          <nav key={column.title} aria-label={column.title}>
            <h2 className="text-xs font-bold uppercase tracking-wide text-muted">{column.title}</h2>
            <ul className="mt-3 flex flex-col text-[15px]">
              {column.links.map(([href, label]) => (
                <li key={href}><Link href={href} className={linkClass}>{label}</Link></li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-5 text-sm text-muted sm:px-6">
          <p>© {t.brand}. {t.rights}</p>
          <div className="flex flex-wrap items-center gap-3 text-ink">
            <Suspense fallback={<span className="h-9 w-40" aria-hidden />}>
              <FooterLanguage locale={locale} label={t.language} />
            </Suspense>
            <ThemeToggle labels={{ theme: t.themeLabel, light: t.themeLight, dark: t.themeDark }} />
          </div>
        </div>
      </div>
    </footer>
  );
}
