import Image from "next/image";
import Link from "next/link";
import { intlLocale, type Locale } from "@/lib/i18n/config";
import type { Messages } from "@/lib/i18n/messages";
import { formatEuro } from "@/lib/utils";
import type { getListings } from "@/lib/queries/listings";
import { imageUrl } from "@/lib/storage-url";
import { artKindFor, ProductArt } from "./product-art";

type Item = Awaited<ReturnType<typeof getListings>>[number];

// Literal class names so Tailwind can see them.
const tints = ["bg-tint-sky", "bg-tint-rose", "bg-tint-mint", "bg-tint-sun"] as const;

export function stripDemoPrefix(name: string) {
  return name.startsWith("DEMO ") ? name.slice(5) : name;
}

export function formatPrice(item: Pick<Item, "type" | "priceCents">, locale: Locale, t: Messages) {
  if (item.type === "trade" || item.priceCents == null) return t.tradeOnly;
  const amount = formatEuro(item.priceCents, intlLocale[locale]);
  return item.type === "rent" ? `${amount} ${t.perDay}` : amount;
}

// Wolt-style tile: photo on top with a round action button, then name, price and a quiet detail line.
export function ListingCard({ item, index, locale, t }: { item: Item; index: number; locale: Locale; t: Messages }) {
  const isDemo = item.name.startsWith("DEMO ");
  return (
    <Link
      href={`/${locale}/listing/${item.id}`}
      style={{ "--i": Math.min(index, 8) } as React.CSSProperties}
      className="anim-rise group flex flex-col overflow-hidden rounded-[1.25rem] bg-surface shadow-[0_0_0_1px_var(--color-line)] transition-[transform,box-shadow] duration-300 ease-spring hover:-translate-y-0.5 hover:shadow-[0_12px_32px_-12px_rgba(35,31,32,0.35),0_0_0_1px_var(--color-line)]"
    >
      <div className={`relative grid aspect-[4/3] place-items-center overflow-hidden ${tints[index % tints.length]}`}>
        {item.coverKey ? (
          <Image
            src={imageUrl(item.coverKey, "thumb")}
            alt=""
            fill
            unoptimized
            sizes="(min-width: 1024px) 280px, (min-width: 640px) 45vw, 100vw"
            className="object-cover transition-transform duration-500 ease-spring group-hover:scale-[1.04]"
          />
        ) : (
          <ProductArt kind={artKindFor(item.categorySlug, item.name)} className="w-[62%] transition-transform duration-500 ease-spring group-hover:scale-105" />
        )}
        <span className="absolute left-3 top-3 rounded-full bg-surface/95 px-2.5 py-1 text-xs font-extrabold shadow-sm">{t[item.type]}</span>
        <span
          aria-hidden
          className="absolute bottom-3 right-3 grid size-9 place-items-center rounded-full bg-surface text-lg font-extrabold shadow-md transition-colors duration-300 group-hover:bg-accent group-hover:text-on-accent"
        >
          →
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-1 p-3.5">
        <h3 className="line-clamp-2 text-[1.05rem] font-extrabold leading-snug tracking-tight">{stripDemoPrefix(item.name)}</h3>
        <p className="text-[1.05rem] font-extrabold tabular-nums">{formatPrice(item, locale, t)}</p>
        <p className="mt-auto pt-1 text-sm opacity-65">
          {item.categoryName}
          {isDemo && ` · ${t.demoBadge}`}
        </p>
      </div>
    </Link>
  );
}
