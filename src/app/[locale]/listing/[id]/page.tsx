import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { headers } from "next/headers";
import { Suspense } from "react";
import { MessageForm } from "@/components/message-form";
import { buttonVariants } from "@/components/ui/button";
import { auth } from "@/lib/auth";
import { getExistingConversationId, MAX_MESSAGE_LENGTH } from "@/lib/queries/messages";
import { startConversation } from "@/app/[locale]/messages/actions";
import { formatPrice, stripDemoPrefix } from "@/components/listing-card";
import { PageShell } from "@/components/page-shell";
import { PhotoGallery } from "@/components/photo-gallery";
import { artKindFor, ProductArt } from "@/components/product-art";
import { intlLocale, isLocale, type Locale } from "@/lib/i18n/config";
import { getMessages, type Messages } from "@/lib/i18n/messages";
import { getListing } from "@/lib/queries/listings";

export default function ListingPage({ params }: PageProps<"/[locale]/listing/[id]">) {
  // `id` is not known at build time, so reading params must happen behind Suspense.
  return (
    <PageShell width="wide" className="sm:py-10">
      <Suspense fallback={<div className="h-[28rem] animate-pulse rounded-[2rem] bg-sunken" aria-hidden />}>
        <ListingContent params={params} />
      </Suspense>
    </PageShell>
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

        <dl className="divide-y divide-ink/10 rounded-[1.75rem] bg-tint-sun px-5 py-2">
          <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-3">
            <dt className="text-xs font-bold uppercase tracking-wide opacity-70">{t.serialNumber}</dt>
            <dd className="font-mono text-lg font-bold tabular-nums">{maskSerial(item.serialNumber)}</dd>
            <dd className="basis-full text-xs opacity-70">{t.serialNote}</dd>
          </div>
          <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-3">
            <dt className="text-xs font-bold uppercase tracking-wide opacity-70">{t.seller}</dt>
            <dd className="text-lg font-bold">
              <Link href={`/${locale}/u/${item.sellerId}`} className="underline underline-offset-4 hover:no-underline">{item.sellerName}</Link>
            </dd>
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

        <Suspense fallback={<div className="h-40 animate-pulse rounded-[1.75rem] bg-sunken" aria-hidden />}>
          <ContactSeller listingId={item.id} sellerId={item.sellerId} locale={locale} t={t} />
        </Suspense>
      </div>
    </div>
  );
}

async function ContactSeller({ listingId, sellerId, locale, t }: { listingId: string; sellerId: string; locale: Locale; t: Messages }) {
  const session = await auth.api.getSession({ headers: await headers() });
  const box = "rounded-[1.75rem] bg-tint-sky p-5";
  if (!session) {
    return (
      <div className={box}>
        <p className="font-bold">{t.contactLogin}</p>
        <Link href={`/${locale}/login`} className={`${buttonVariants()} mt-3`}>{t.login}</Link>
      </div>
    );
  }
  if (session.user.id === sellerId) return <p className={`${box} font-bold`}>{t.contactOwn}</p>;

  const existing = await getExistingConversationId(listingId, session.user.id);
  if (existing) {
    return (
      <div className={box}>
        <Link href={`/${locale}/messages/${existing}`} className={buttonVariants()}>{t.contactOpen}</Link>
      </div>
    );
  }
  return (
    <section className={box}>
      <h2 className="mb-3 font-bold">{t.contactTitle}</h2>
      <MessageForm
        action={startConversation}
        locale={locale}
        targetId={listingId}
        placeholder={t.contactPlaceholder}
        submitLabel={t.contactSend}
        errorLabel={t.messageInvalid}
          rateLabel={t.tooMany}
        maxLength={MAX_MESSAGE_LENGTH}
      />
    </section>
  );
}
