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
      className="grid h-9 min-w-9 place-items-center rounded-control px-2 text-sm font-medium text-muted transition-colors hover:bg-sunken hover:text-ink"
    >
      {other.toUpperCase()}
    </Link>
  );
}
