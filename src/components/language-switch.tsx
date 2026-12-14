"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Locale } from "@/lib/i18n/config";

export function LanguageSwitch({ locale, label }: { locale: Locale; label: string }) {
  const pathname = usePathname();
  const other: Locale = locale === "el" ? "en" : "el";
  const target = pathname.replace(/^\/(el|en)/, `/${other}`);
  return (
    <Link
      href={target}
      hrefLang={other}
      aria-label={`${label}: ${other.toUpperCase()}`}
      className="grid h-9 min-w-9 place-items-center rounded-full px-2 text-sm font-bold transition-colors hover:bg-ink/10"
    >
      {other.toUpperCase()}
    </Link>
  );
}
