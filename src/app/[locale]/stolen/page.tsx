import { io } from "next/cache";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Button } from "@/components/ui/button";
import { intlLocale, isLocale, type Locale } from "@/lib/i18n/config";
import { getMessages } from "@/lib/i18n/messages";
import { lookupSerial } from "@/lib/queries/theft";
import { clientIp, isRateLimited, limits } from "@/lib/rate-limit";

export default async function StolenPage({ params, searchParams }: PageProps<"/[locale]/stolen">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getMessages(locale);
  return (
    <div className="mx-auto w-full max-w-xl px-4 py-10 sm:py-14">
      <h1 className="font-display text-4xl font-extrabold tracking-[-0.04em]">{t.stolenTitle}</h1>
      <p className="mt-2 text-lg">{t.stolenText}</p>
      <form className="mt-6 flex gap-2" role="search">
        <input
          name="serial"
          required
          minLength={3}
          maxLength={64}
          aria-label={t.stolenField}
          placeholder={t.stolenField}
          className="min-w-0 flex-1 rounded-full border-[3px] border-ink bg-surface px-5 py-3"
        />
        <Button type="submit">{t.stolenSubmit}</Button>
      </form>
      <Suspense fallback={null}>
        <Result locale={locale} searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Result({ locale, searchParams }: { locale: Locale; searchParams: PageProps<"/[locale]/stolen">["searchParams"] }) {
  const raw = (await searchParams).serial;
  const serial = (Array.isArray(raw) ? raw[0] : raw)?.trim();
  if (!serial || serial.length < 3 || serial.length > 64) return null;
  const t = getMessages(locale);
  const ip = clientIp(await headers());
  // The limiter reads the clock; Next 16 only allows that after io() once request data is awaited.
  await io();
  if (isRateLimited(`serial:${ip}`, limits.serialLookup)) {
    return <p role="alert" className="mt-6 font-bold text-danger">{t.tooMany}</p>;
  }
  const result = await lookupSerial(serial);
  const date = result.reportedAt ? new Intl.DateTimeFormat(intlLocale[locale], { dateStyle: "medium" }).format(new Date(result.reportedAt)) : "";
  return result.stolen ? (
    <div role="status" className="mt-6 rounded-[1.75rem] bg-tint-rose p-6">
      <p className="text-xl font-extrabold">{t.stolenYes}</p>
      <p className="mt-1">{t.stolenYesText} {date}.</p>
    </div>
  ) : (
    <div role="status" className="mt-6 rounded-[1.75rem] bg-tint-mint p-6">
      <p className="text-xl font-extrabold">{t.stolenNo}</p>
      <p className="mt-1">{t.stolenNoText}</p>
    </div>
  );
}
