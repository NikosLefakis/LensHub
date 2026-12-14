import { ScanLine, Search, ShieldAlert, ShieldCheck } from "lucide-react";
import { io } from "next/cache";
import { PageShell } from "@/components/page-shell";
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
  const steps = [
    { title: t.stolenStep1, text: t.stolenStep1Text, Icon: ScanLine },
    { title: t.stolenStep2, text: t.stolenStep2Text, Icon: Search },
    { title: t.stolenStep3, text: t.stolenStep3Text, Icon: ShieldCheck },
  ];
  return (
    <PageShell width="form" title={t.stolenTitle} subtitle={t.stolenText}>
      <form role="search" noValidate className="rounded-[1.75rem] bg-surface p-5 shadow-[0_0_0_1px_var(--color-line)] sm:p-6">
        <label htmlFor="serial" className="sr-only">{t.stolenField}</label>
        <div className="flex items-center gap-2 rounded-full bg-sunken p-1.5 pl-5 focus-within:ring-2 focus-within:ring-ink">
          <ScanLine className="size-5 shrink-0 opacity-60" aria-hidden />
          <input
            id="serial"
            name="serial"
            maxLength={64}
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            placeholder={t.stolenField}
            className="min-w-0 flex-1 bg-transparent py-2.5 font-mono text-base uppercase tracking-wide outline-none placeholder:font-sans placeholder:normal-case placeholder:tracking-normal placeholder:text-muted focus-visible:outline-none"
          />
          <Button type="submit">{t.stolenSubmit}</Button>
        </div>
        <p className="mt-3 px-2 text-sm opacity-70">{t.stolenHint}</p>
      </form>
      <Suspense fallback={null}>
        <Result locale={locale} searchParams={searchParams} />
      </Suspense>
      <ol className="mt-10 grid gap-3 sm:grid-cols-3">
        {steps.map(({ title, text, Icon }, i) => (
          <li key={title} className="anim-rise rounded-[1.5rem] bg-tint-sun p-5" style={{ "--i": i } as React.CSSProperties}>
            <Icon className="size-6" aria-hidden />
            <p className="mt-3 font-extrabold">{title}</p>
            <p className="mt-1 text-sm opacity-80">{text}</p>
          </li>
        ))}
      </ol>
    </PageShell>
  );
}

async function Result({ locale, searchParams }: { locale: Locale; searchParams: PageProps<"/[locale]/stolen">["searchParams"] }) {
  const raw = (await searchParams).serial;
  const serial = (Array.isArray(raw) ? raw[0] : raw)?.trim();
  if (!serial) return null;
  const t = getMessages(locale);
  if (serial.length < 3 || serial.length > 64) return <p role="alert" className="mt-4 px-2 font-bold text-danger">{t.stolenShort}</p>;
  const ip = clientIp(await headers());
  // The limiter reads the clock; Next 16 only allows that after io() once request data is awaited.
  await io();
  if (isRateLimited(`serial:${ip}`, limits.serialLookup)) {
    return <p role="alert" className="mt-6 font-bold text-danger">{t.tooMany}</p>;
  }
  const result = await lookupSerial(serial);
  const date = result.reportedAt ? new Intl.DateTimeFormat(intlLocale[locale], { dateStyle: "medium" }).format(new Date(result.reportedAt)) : "";
  const shown = <p className="mt-3 break-all font-mono text-sm opacity-70">{t.stolenChecked}: {serial.toUpperCase()}</p>;
  return result.stolen ? (
    <div role="status" className="anim-pop mt-6 flex gap-4 rounded-[1.75rem] bg-tint-rose p-6">
      <ShieldAlert className="size-9 shrink-0 text-danger" aria-hidden />
      <div>
        <p className="text-xl font-extrabold">{t.stolenYes}</p>
        <p className="mt-1">{t.stolenYesText} {date}.</p>
        {shown}
      </div>
    </div>
  ) : (
    <div role="status" className="anim-pop mt-6 flex gap-4 rounded-[1.75rem] bg-tint-mint p-6">
      <ShieldCheck className="size-9 shrink-0 text-ok" aria-hidden />
      <div>
        <p className="text-xl font-extrabold">{t.stolenNo}</p>
        <p className="mt-1">{t.stolenNoText}</p>
        {shown}
      </div>
    </div>
  );
}
