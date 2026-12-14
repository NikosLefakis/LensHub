"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { locales, type Locale } from "@/lib/i18n/config";
import { cn } from "@/lib/utils";

const names: Record<Locale, string> = { el: "Ελληνικά", en: "English" };

export function FooterLanguage({ locale, label }: { locale: Locale; label: string }) {
  const pathname = usePathname();
  return (
    <div role="group" aria-label={label} className="inline-flex rounded-full border-2 border-ink p-0.5">
      {locales.map((l) => (
        <Link
          key={l}
          href={pathname.replace(/^\/(el|en)/, `/${l}`)}
          hrefLang={l}
          lang={l}
          aria-current={l === locale ? "true" : undefined}
          className={cn(
            "inline-flex h-8 items-center rounded-full px-3 text-sm font-bold transition-colors",
            l === locale ? "bg-ink text-paper" : "hover:bg-ink/10",
          )}
        >
          {names[l]}
        </Link>
      ))}
    </div>
  );
}
