import { Camera } from "lucide-react";
import { intlLocale, type Locale } from "@/lib/i18n/config";
import type { Messages } from "@/lib/i18n/messages";
import { formatEuro } from "@/lib/utils";
import type { getListings } from "@/lib/queries/listings";

type Item = Awaited<ReturnType<typeof getListings>>[number];

const typeStyles = {
  sale: "bg-ink text-paper",
  rent: "bg-accent-soft text-ink",
  trade: "bg-sunken text-ink",
} as const;

export function ListingCard({ item, locale, t }: { item: Item; locale: Locale; t: Messages }) {
  const isDemo = item.name.startsWith("DEMO ");
  const title = isDemo ? item.name.slice(5) : item.name;
  const price =
    item.type === "trade" || item.priceCents == null
      ? t.tradeOnly
      : item.type === "rent"
        ? `${formatEuro(item.priceCents, intlLocale[locale])} ${t.perDay}`
        : formatEuro(item.priceCents, intlLocale[locale]);

  return (
    <article className="group flex flex-col overflow-hidden rounded-card border border-line bg-surface shadow-card transition-transform duration-300 ease-out-expo hover:-translate-y-0.5">
      <div className="relative grid aspect-[4/3] place-items-center bg-sunken text-muted">
        <Camera className="size-9 opacity-50" aria-hidden />
        <span className="sr-only">{t.noImage}</span>
        <span className={`absolute left-3 top-3 rounded-full px-2.5 py-1 text-xs font-medium ${typeStyles[item.type]}`}>
          {t[item.type]}
        </span>
        {isDemo && (
          <span className="absolute right-3 top-3 rounded-full border border-line bg-surface px-2 py-0.5 text-[11px] font-medium text-muted">
            {t.demoBadge}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1 p-4">
        <p className="text-xs text-muted">{item.categoryName}</p>
        <h3 className="font-medium leading-snug">{title}</h3>
        <p className="mt-auto pt-3 text-lg font-semibold tabular-nums">{price}</p>
      </div>
    </article>
  );
}
