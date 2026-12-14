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
      <section className="border-b border-line">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
          <h1 className="max-w-2xl font-display text-4xl font-extrabold leading-[1.08] tracking-[-0.035em] sm:text-6xl">{t.heroTitle}</h1>
          <p className="mt-4 max-w-xl text-lg text-muted">{t.heroText}</p>
          <Suspense fallback={<div className="mt-8 h-12" />}>
            <SearchBar locale={locale} t={t} searchParams={searchParams as SearchParams} />
          </Suspense>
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
    <form action={`/${locale}`} className="mt-8 flex max-w-xl gap-2" role="search">
      <div className="relative flex-1">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
        <input
          name="q"
          defaultValue={q}
          placeholder={t.searchPlaceholder}
          aria-label={t.search}
          className="h-12 w-full rounded-control border border-line bg-surface pl-10 pr-3 text-base outline-none transition-shadow focus:border-ink focus:ring-2 focus:ring-accent/70"
        />
      </div>
      {type && <input type="hidden" name="type" value={type} />}
      {category && <input type="hidden" name="category" value={category} />}
      <button type="submit" className={cn(buttonVariants({ variant: "dark" }), "h-12")}>{t.search}</button>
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
      "inline-flex h-10 items-center rounded-full border px-4 text-sm font-medium transition-colors",
      active ? "border-ink bg-ink text-paper" : "border-line bg-surface hover:bg-sunken",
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
        <Link href={href({ category: undefined })} className={cn(tab(!category), "h-9 shrink-0")}>{t.allCategories}</Link>
        {categories.map((c) => (
          <Link key={c.id} href={href({ category: c.slug })} className={cn(tab(category === c.slug), "h-9 shrink-0")}>{c.name}</Link>
        ))}
      </div>

      {items.length === 0 ? (
        <div className="mt-10 rounded-card border border-dashed border-line bg-surface px-6 py-14 text-center">
          <h2 className="text-lg font-semibold">{filtered ? t.noResultsTitle : t.emptyTitle}</h2>
          <p className="mx-auto mt-1 max-w-sm text-muted">{filtered ? t.noResultsText : t.emptyText}</p>
          {filtered && (
            <Link href={`/${locale}`} className={cn(buttonVariants({ variant: "outline" }), "mt-5")}>{t.clearFilters}</Link>
          )}
        </div>
      ) : (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => <ListingCard key={item.id} item={item} locale={locale} t={t} />)}
        </div>
      )}
    </>
  );
}

function ListingsSkeleton() {
  return (
    <div className="mt-2 grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-hidden>
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="h-72 animate-pulse rounded-card bg-sunken" />
      ))}
    </div>
  );
}
