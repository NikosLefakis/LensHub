import { ArrowLeft, ChevronRight, MapPin, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { headers } from "next/headers";
import { Suspense } from "react";
import { Avatar } from "@/components/avatar";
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
import { cn } from "@/lib/utils";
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

  const price = formatPrice(item, locale, t);
  // Rental prices read "25 € /day": show the amount large and the unit quiet.
  const cut = item.type === "rent" ? price.lastIndexOf(" ") : -1;
  const [amount, unit] = cut > 0 ? [price.slice(0, cut), price.slice(cut + 1)] : [price, ""];
  const serialLast = maskSerial(item.serialNumber);

  return (
    <div className="mt-4 grid gap-6 lg:grid-cols-[1.25fr_1fr] lg:items-start">
      <div className="lg:sticky lg:top-24">
        {item.images.length > 0 ? (
          <PhotoGallery keys={item.images.map((i) => i.storageKey)} alt={stripDemoPrefix(item.name)} />
        ) : (
          <div className="grid aspect-[4/3] place-items-center rounded-[2rem] bg-tint-sky p-8">
            <ProductArt kind={artKindFor(item.categorySlug, item.name)} className="w-full max-w-sm" />
          </div>
        )}
      </div>

      <div className="flex flex-col gap-5">
        <div className="anim-rise">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-ink px-3 py-1 text-xs font-extrabold text-paper">{t[item.type]}</span>
            <span className="rounded-full bg-sunken px-3 py-1 text-xs font-bold">{item.categoryName}</span>
            <span className="text-xs opacity-60">{t.listingPosted} {dateFormat.format(item.createdAt)}</span>
          </div>
          <h1 className="mt-3 font-display text-3xl font-extrabold leading-[1.1] tracking-[-0.04em] sm:text-4xl">{stripDemoPrefix(item.name)}</h1>
          <p className="mt-3 flex items-baseline gap-2">
            <span className="text-4xl font-extrabold tabular-nums tracking-tight">{amount}</span>
            {unit && <span className="text-lg font-bold opacity-60">{unit}</span>}
          </p>
        </div>

        <Link
          href={`/${locale}/u/${item.sellerId}`}
          className="anim-rise flex items-center gap-3 rounded-[1.5rem] bg-surface p-4 shadow-[0_0_0_1px_var(--color-line)] transition-shadow hover:shadow-[0_8px_24px_-12px_rgba(35,31,32,0.3),0_0_0_1px_var(--color-line)]"
          style={{ "--i": 1 } as React.CSSProperties}
        >
          <Avatar name={item.sellerName} avatarKey={item.sellerAvatarKey} size="md" />
          <span className="min-w-0 flex-1">
            <span className="block text-xs font-bold uppercase tracking-wide opacity-60">{t.seller}</span>
            <span className="block truncate text-lg font-extrabold">{item.sellerName}</span>
            {item.sellerCity && <span className="flex items-center gap-1 text-sm opacity-70"><MapPin className="size-3.5" aria-hidden />{item.sellerCity}</span>}
          </span>
          <ChevronRight className="size-5 opacity-50" aria-hidden />
        </Link>

        <Suspense fallback={<div className="h-28 animate-pulse rounded-[1.75rem] bg-sunken" aria-hidden />}>
          <ContactSeller listingId={item.id} sellerId={item.sellerId} locale={locale} t={t} />
        </Suspense>

        {item.description && (
          <section>
            <h2 className="text-sm font-bold uppercase tracking-wide opacity-60">{t.descriptionLabel}</h2>
            <p className="mt-1.5 whitespace-pre-line text-[1.05rem] leading-relaxed">{item.description}</p>
          </section>
        )}

        <section className="rounded-[1.5rem] bg-tint-sun p-5">
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 size-6 shrink-0" aria-hidden />
            <div className="min-w-0 flex-1">
              <h2 className="font-extrabold">{t.listingTrust}</h2>
              <p className="mt-1 text-sm opacity-80">{t.listingTrustText}</p>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-paper/70 px-4 py-2.5">
                <span>
                  <span className="block text-xs font-bold uppercase tracking-wide opacity-60">{t.serialNumber}</span>
                  <span className="font-mono text-lg font-bold tabular-nums">{serialLast}</span>
                </span>
                <Link href={`/${locale}/stolen`} className="text-sm font-bold underline underline-offset-4 hover:no-underline">{t.listingCheckSerial}</Link>
              </div>
            </div>
          </div>
        </section>

        <section className="rounded-[1.5rem] bg-tint-mint p-5">
          <h2 className="font-extrabold">{t.historyTitle}</h2>
          {item.history.length === 0 ? (
            <p className="mt-2 text-sm opacity-80">{t.historyEmpty}</p>
          ) : (
            <ol className="mt-4 space-y-4 border-l-2 border-ink/20 pl-5">
              {item.history.map((h) => (
                <li key={h.id} className="relative">
                  <span className="absolute -left-[1.62rem] top-1.5 size-3 rounded-full bg-ink ring-4 ring-tint-mint" aria-hidden />
                  <p className="font-bold">{t.actions[h.action]} · {h.recipient}</p>
                  <time className="text-sm tabular-nums opacity-70" dateTime={h.actionDate}>{dateFormat.format(new Date(h.actionDate))}</time>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>
    </div>
  );
}

async function ContactSeller({ listingId, sellerId, locale, t }: { listingId: string; sellerId: string; locale: Locale; t: Messages }) {
  const session = await auth.api.getSession({ headers: await headers() });
  const box = "rounded-[1.5rem] bg-tint-sky p-5";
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
        <Link href={`/${locale}/messages/${existing}`} className={cn(buttonVariants(), "w-full")}>{t.contactOpen}</Link>
      </div>
    );
  }
  return (
    <section className={box}>
      <h2 className="mb-3 text-lg font-extrabold">{t.listingMessageSeller}</h2>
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
