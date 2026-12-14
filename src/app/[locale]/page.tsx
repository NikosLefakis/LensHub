import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { HeroCarousel } from "@/components/hero-carousel";
import { ListingCard } from "@/components/listing-card";
import { LiveSearch } from "@/components/live-search";
import { buttonVariants } from "@/components/ui/button";
import { isLocale, type Locale } from "@/lib/i18n/config";
import { getMessages, type Messages } from "@/lib/i18n/messages";
import { getCategories, getListings, listingTypes, type ListingType } from "@/lib/queries/listings";
import { cn } from "@/lib/utils";
import { notFound } from "next/navigation";

type SearchParams = Promise<{ q?: string; type?: string; category?: string }>;

export default async function HomePage({ params, searchParams }: PageProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getMessages(locale);

  return (
    <>
      <section className="mx-auto max-w-6xl px-4 sm:px-6">
        <HeroCarousel
          slideLabel={t.heroSlideLabel}
          slides={[
            <HeroSlide key="search" tone="bg-accent">
              <h1 className="font-display text-[clamp(1.4rem,2.5vw,2.1rem)] font-extrabold leading-[1.1] tracking-[-0.04em]">
                {t.heroParts[0]}
                <span className="rounded-[0.14em] bg-ink px-[0.12em] text-accent">{t.heroParts[1]}</span>
                {t.heroParts[2]}
              </h1>
              <p className="mt-2 max-w-[60ch] text-[0.95rem] font-medium">{t.heroLead}</p>
              <Suspense fallback={<div className="mt-4 h-12" />}>
                <SearchBar locale={locale} t={t} searchParams={searchParams as SearchParams} />
              </Suspense>
            </HeroSlide>,
            <HeroSlide key="serial" tone="bg-tint-mint">
              <h2 className="font-display text-[clamp(1.4rem,2.5vw,2.1rem)] font-extrabold leading-[1.1] tracking-[-0.04em]">{t.heroSerialTitle}</h2>
              <p className="mt-2 max-w-[60ch] text-[0.95rem] font-medium">{t.heroSerialText}</p>
              <Link href={`/${locale}/stolen`} className={cn(buttonVariants(), "mt-4")}>{t.heroSerialCta}</Link>
            </HeroSlide>,
            <HeroSlide key="sell" tone="bg-tint-sky">
              <h2 className="font-display text-[clamp(1.4rem,2.5vw,2.1rem)] font-extrabold leading-[1.1] tracking-[-0.04em]">{t.heroSellTitle}</h2>
              <p className="mt-2 max-w-[60ch] text-[0.95rem] font-medium">{t.heroSellText}</p>
              <Link href={`/${locale}/sell`} className={cn(buttonVariants(), "mt-4")}>{t.heroSellCta}</Link>
            </HeroSlide>,
          ]}
        />
      </section>
      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <Suspense fallback={<ListingsSkeleton />}>
          <Listings locale={locale} t={t} searchParams={searchParams as SearchParams} />
        </Suspense>
      </section>
    </>
  );
}

function HeroSlide({ tone, children }: { tone: string; children: React.ReactNode }) {
  return (
    <div className={cn("grid min-h-[11rem] items-center gap-6 px-6 py-5 text-on-accent sm:px-9 sm:py-6 lg:grid-cols-[1.8fr_1fr]", tone)}>
      <div className="anim-rise">{children}</div>
      <Image src="/brand/mark-color.svg" alt="" width={96} height={96} className="ml-auto hidden w-full max-w-[6rem] -rotate-6 lg:block" />
    </div>
  );
}

async function SearchBar({ locale, t, searchParams }: { locale: Locale; t: Messages; searchParams: SearchParams }) {
  const { q = "", type = "", category = "" } = await searchParams;
  return (
    <LiveSearch
      locale={locale}
      initialQuery={q}
      type={type}
      category={category}
      labels={{ placeholder: t.searchPlaceholder, search: t.search }}
    />
  );
}

async function Listings({ locale, t, searchParams }: { locale: Locale; t: Messages; searchParams: SearchParams }) {
  const sp = await searchParams;
  const type = listingTypes.includes(sp.type as ListingType) ? (sp.type as ListingType) : undefined;
  const q = sp.q?.trim().slice(0, 80) || undefined;
  const category = sp.category || undefined;
  const [items, categories] = await Promise.all([getListings({ q, type, category }), getCategories()]);

  const href = (next: { type?: string; category?: string }) => {
    const p = new URLSearchParams();
    if (q) p.set("q", q);
    const nt = "type" in next ? next.type : type;
    const nc = "category" in next ? next.category : category;
    if (nt) p.set("type", nt);
    if (nc) p.set("category", nc);
    const s = p.toString();
    return `/${locale}${s ? `?${s}` : ""}`;
  };
  const filtered = Boolean(q || type || category);

  const tab = (active: boolean) =>
    cn(
      "inline-flex h-10 items-center rounded-full px-5 text-[15px] font-bold transition-[transform,background-color] duration-300 ease-spring active:scale-95",
      active ? "bg-ink text-paper" : "bg-sunken hover:bg-ink/10",
    );

  return (
    <>
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label={t.categories}>
        <Link href={href({ type: undefined })} className={tab(!type)} aria-current={!type ? "true" : undefined}>{t.all}</Link>
        {listingTypes.map((value) => (
          <Link key={value} href={href({ type: value })} className={tab(type === value)} aria-current={type === value ? "true" : undefined}>
            {t[value]}
          </Link>
        ))}
        <span className="ml-auto text-sm text-muted tabular-nums" aria-live="polite">{t.results(items.length)}</span>
      </div>

      <div className="mt-3 flex gap-2 overflow-x-auto pb-2 [scrollbar-width:thin]">
        <Link href={href({ category: undefined })} className={cn(tab(!category), "h-9 shrink-0 px-4 text-sm")}>{t.allCategories}</Link>
        {categories.map((c) => (
          <Link key={c.id} href={href({ category: c.slug })} className={cn(tab(category === c.slug), "h-9 shrink-0 px-4 text-sm")}>{c.name}</Link>
        ))}
      </div>

      {items.length === 0 ? (
        <div className="mt-10 rounded-[1.75rem] border-[3px] border-dashed border-ink/30 px-6 py-14 text-center">
          <h2 className="text-lg font-semibold">{filtered ? t.noResultsTitle : t.emptyTitle}</h2>
          <p className="mx-auto mt-1 max-w-sm text-muted">{filtered ? t.noResultsText : t.emptyText}</p>
          {filtered && (
            <Link href={`/${locale}`} className={cn(buttonVariants({ variant: "outline" }), "mt-4")}>{t.clearFilters}</Link>
          )}
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
          {items.map((item, i) => <ListingCard key={item.id} item={item} index={i} locale={locale} t={t} />)}
        </div>
      )}
    </>
  );
}

function ListingsSkeleton() {
  return (
    <div className="mt-2 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4" aria-hidden>
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="h-64 animate-pulse rounded-[1.25rem] bg-sunken" />
      ))}
    </div>
  );
}
