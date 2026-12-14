import Link from "next/link";
import type { Locale } from "@/lib/i18n/config";
import { getMessages } from "@/lib/i18n/messages";

export function Footer({ locale }: { locale: Locale }) {
  const t = getMessages(locale);
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-8 text-sm text-muted sm:px-6">
        <p>
          <span className="font-medium text-ink">{t.brand}</span> · {t.footer}
        </p>
        <Link href={`/${locale}/stolen`} className="font-bold text-ink underline underline-offset-4">
          {t.stolenNav}
        </Link>
      </div>
    </footer>
  );
}
