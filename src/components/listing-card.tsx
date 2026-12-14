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

export function ListingCard({ item, index, locale, t }: { item: Item; index: number; locale: Locale; t: Messages }) {
  const isDemo = item.name.startsWith("DEMO ");
  return (
    <Link
      href={`/${locale}/listing/${item.id}`}
      className={`group flex flex-col gap-3.5 rounded-[1.75rem] p-4 transition-transform duration-500 ease-spring hover:-translate-y-1.5 ${tints[index % tints.length]}`}
    >
      <div className="relative grid aspect-[4/3] place-items-center overflow-hidden rounded-[1.25rem]">
        {item.coverKey ? (
          <Image
            src={imageUrl(item.coverKey, "thumb")}
            alt=""
            fill
            unoptimized
            sizes="(min-width: 1024px) 360px, (min-width: 640px) 45vw, 100vw"
            className="object-cover transition-transform duration-500 ease-spring group-hover:scale-105"
          />
        ) : (
          <ProductArt
            kind={artKindFor(item.categorySlug, item.name)}
            className="w-[70%] transition-transform duration-500 ease-spring group-hover:scale-105"
          />
        )}
      </div>
      <div className="flex items-end justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-bold uppercase tracking-wide opacity-70">
            {t[item.type]} · {item.categoryName}
            {isDemo && ` · ${t.demoBadge}`}
          </p>
          <h3 className="mt-0.5 text-xl font-extrabold leading-tight tracking-tight">{stripDemoPrefix(item.name)}</h3>
        </div>
        <span className="shrink-0 rounded-full bg-ink px-3.5 py-2 text-sm font-extrabold text-paper">
          {formatPrice(item, locale, t)}
        </span>
      </div>
    </Link>
  );
}
