import Image from "next/image";
import Link from "next/link";
import { Search } from "lucide-react";
import { Suspense } from "react";
import { ListingCard } from "@/components/listing-card";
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
        <div className="grid items-center gap-6 overflow-hidden rounded-[2.25rem] bg-accent p-7 sm:p-12 lg:grid-cols-[1.3fr_1fr] lg:p-16">
          <div>
            <h1 className="font-display text-[clamp(2.25rem,5vw,4.25rem)] font-extrabold leading-[1.08] tracking-[-0.05em]">
              {t.heroParts[0]}
              <span className="rounded-[0.14em] bg-ink px-[0.12em] text-accent">{t.heroParts[1]}</span>
              {t.heroParts[2]}
            </h1>
            <p className="mt-5 max-w-[38ch] text-lg font-medium">{t.heroLead}</p>
            <Suspense fallback={<div className="mt-7 h-14" />}>
              <SearchBar locale={locale} t={t} searchParams={searchParams as SearchParams} />
            </Suspense>
          </div>
          <Image
            src="/brand/mark-color.svg"
            alt=""
            width={320}
            height={320}
            priority
            className="ml-auto hidden w-full max-w-xs -rotate-6 lg:block"
          />
        </div>
      </section>
      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <Suspense fallback={<ListingsSkeleton />}>
          <Listings locale={locale} t={t} searchParams={searchParams as SearchParams} />
        </Suspense>
      </section>
    </>
  );
}

async function SearchBar({ locale, t, searchParams }: { locale: Locale; t: Messages; searchParams: SearchParams }) {
  const { q = "", type = "", category = "" } = await searchParams;
  return (
    <form action={`/${locale}`} className="mt-7 flex max-w-xl gap-1.5 rounded-full bg-white p-1.5" role="search">
      <div className="relative flex-1">
        <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
        <input
          name="q"
          defaultValue={q}
          placeholder={t.searchPlaceholder}
          aria-label={t.search}
          className="h-11 w-full rounded-full bg-transparent pl-10 pr-3 text-base outline-none placeholder:text-muted"
        />
      </div>
      {type && <input type="hidden" name="type" value={type} />}
      {category && <input type="hidden" name="category" value={category} />}
      <button type="submit" className={cn(buttonVariants({ variant: "dark" }))}>{t.search}</button>
    </form>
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
      "inline-flex h-10 items-center rounded-full border-[3px] border-ink px-5 text-[15px] font-bold transition-transform duration-300 ease-spring hover:scale-105 active:scale-95",
      active ? "bg-ink text-paper" : "bg-transparent",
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
        <Link href={href({ category: undefined })} className={cn(tab(!category), "h-9 shrink-0 border-2 px-4 text-sm")}>{t.allCategories}</Link>
        {categories.map((c) => (
          <Link key={c.id} href={href({ category: c.slug })} className={cn(tab(category === c.slug), "h-9 shrink-0 border-2 px-4 text-sm")}>{c.name}</Link>
        ))}
      </div>

      {items.length === 0 ? (
        <div className="mt-10 rounded-[1.75rem] border-[3px] border-dashed border-ink/30 px-6 py-14 text-center">
          <h2 className="text-lg font-semibold">{filtered ? t.noResultsTitle : t.emptyTitle}</h2>
          <p className="mx-auto mt-1 max-w-sm text-muted">{filtered ? t.noResultsText : t.emptyText}</p>
          {filtered && (
            <Link href={`/${locale}`} className={cn(buttonVariants({ variant: "outline" }), "mt-5")}>{t.clearFilters}</Link>
          )}
        </div>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item, i) => <ListingCard key={item.id} item={item} index={i} locale={locale} t={t} />)}
        </div>
      )}
    </>
  );
}

function ListingsSkeleton() {
  return (
    <div className="mt-2 grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-hidden>
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="h-72 animate-pulse rounded-[1.75rem] bg-sunken" />
      ))}
    </div>
  );
}
