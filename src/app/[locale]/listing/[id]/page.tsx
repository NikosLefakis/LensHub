import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { formatPrice, stripDemoPrefix } from "@/components/listing-card";
import { PhotoGallery } from "@/components/photo-gallery";
import { artKindFor, ProductArt } from "@/components/product-art";
import { intlLocale, isLocale, type Locale } from "@/lib/i18n/config";
import { getMessages, type Messages } from "@/lib/i18n/messages";
import { getListing } from "@/lib/queries/listings";

export default function ListingPage({ params }: PageProps<"/[locale]/listing/[id]">) {
  // `id` is not known at build time, so reading params must happen behind Suspense.
  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
      <Suspense fallback={<div className="mt-12 h-[28rem] animate-pulse rounded-[2rem] bg-sunken" aria-hidden />}>
        <ListingContent params={params} />
      </Suspense>
    </div>
  );
}

async function ListingContent({ params }: { params: PageProps<"/[locale]/listing/[id]">["params"] }) {
  const { locale, id } = await params;
  if (!isLocale(locale)) notFound();
  const t = getMessages(locale);
  return (
    <>
      <Link href={`/${locale}`} className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-bold hover:bg-ink/10">
        <ArrowLeft className="size-4" aria-hidden />
        {t.backToListings}
      </Link>
      <Detail id={id} locale={locale} t={t} />
    </>
  );
}

// Show only the last four characters: enough to match the item, not enough to clone its identity.
const maskSerial = (serial: string) => `${"•".repeat(Math.max(serial.length - 4, 3))}${serial.slice(-4)}`;

async function Detail({ id, locale, t }: { id: string; locale: Locale; t: Messages }) {
  const item = await getListing(id);
  if (!item) notFound();
  const dateFormat = new Intl.DateTimeFormat(intlLocale[locale], { dateStyle: "medium" });

  return (
    <div className="mt-4 grid gap-4 lg:grid-cols-[1.2fr_1fr]">
      {item.images.length > 0 ? (
        <PhotoGallery keys={item.images.map((i) => i.storageKey)} alt={stripDemoPrefix(item.name)} />
      ) : (
        <div className="grid place-items-center rounded-[2rem] bg-tint-sky p-8 sm:p-12">
          <ProductArt kind={artKindFor(item.categorySlug, item.name)} className="w-full max-w-md" />
        </div>
      )}

      <div className="flex flex-col gap-5">
        <div>
          <p className="text-xs font-bold uppercase tracking-wide opacity-70">
            {t[item.type]} · {item.categoryName}
          </p>
          <h1 className="mt-1 font-display text-4xl font-extrabold leading-[1.1] tracking-[-0.04em] sm:text-5xl">
            {stripDemoPrefix(item.name)}
          </h1>
          <p className="mt-4 inline-block rounded-full bg-ink px-5 py-2.5 text-2xl font-extrabold text-paper">
            {formatPrice(item, locale, t)}
          </p>
        </div>

        {item.description && (
          <section>
            <h2 className="text-sm font-bold uppercase tracking-wide opacity-70">{t.descriptionLabel}</h2>
            <p className="mt-1.5 whitespace-pre-line text-lg">{item.description}</p>
          </section>
        )}

        <dl className="grid gap-3 rounded-[1.75rem] bg-tint-sun p-5 sm:grid-cols-2">
          <div>
            <dt className="text-xs font-bold uppercase tracking-wide opacity-70">{t.serialNumber}</dt>
            <dd className="mt-1 font-mono text-lg font-bold tabular-nums">{maskSerial(item.serialNumber)}</dd>
            <dd className="mt-1 text-xs opacity-70">{t.serialNote}</dd>
          </div>
          <div>
            <dt className="text-xs font-bold uppercase tracking-wide opacity-70">{t.seller}</dt>
            <dd className="mt-1 text-lg font-bold">{item.sellerName}</dd>
          </div>
        </dl>

        <section className="rounded-[1.75rem] bg-tint-mint p-5">
          <h2 className="text-sm font-bold uppercase tracking-wide opacity-70">{t.historyTitle}</h2>
          {item.history.length === 0 ? (
            <p className="mt-2">{t.historyEmpty}</p>
          ) : (
            <ol className="mt-3 space-y-2">
              {item.history.map((h) => (
                <li key={h.id} className="flex flex-wrap items-baseline justify-between gap-x-4 rounded-2xl bg-paper/70 px-4 py-2.5">
                  <span className="font-bold">{t.actions[h.action]} · {h.recipient}</span>
                  <time className="text-sm tabular-nums opacity-70" dateTime={h.actionDate}>
                    {dateFormat.format(new Date(h.actionDate))}
                  </time>
                </li>
              ))}
            </ol>
          )}
        </section>

        <p className="rounded-full border-[3px] border-dashed border-ink/30 px-5 py-3 text-center text-sm font-medium">
          {t.contactSoon}
        </p>
      </div>
    </div>
  );
}
