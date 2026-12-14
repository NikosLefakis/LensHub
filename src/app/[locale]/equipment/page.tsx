import { Trash2 } from "lucide-react";
import Link from "next/link";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { stripDemoPrefix } from "@/components/listing-card";
import { TheftForm } from "@/components/theft-form";
import { TrackingForm } from "@/components/tracking-form";
import { buttonVariants } from "@/components/ui/button";
import { auth } from "@/lib/auth";
import { intlLocale, isLocale, type Locale } from "@/lib/i18n/config";
import { getMessages } from "@/lib/i18n/messages";
import { getOwnedEquipment } from "@/lib/queries/equipment";
import { clearTheftAction, deleteTrackingEntry } from "./actions";

export default async function EquipmentPage({ params }: PageProps<"/[locale]/equipment">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getMessages(locale);
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-10 sm:py-14">
      <h1 className="font-display text-4xl font-extrabold tracking-[-0.04em]">{t.equipmentTitle}</h1>
      <p className="mt-2 text-lg">{t.equipmentText}</p>
      <Suspense fallback={<div className="mt-8 h-64 animate-pulse rounded-[1.75rem] bg-sunken" aria-hidden />}>
        <EquipmentContent locale={locale} />
      </Suspense>
    </div>
  );
}

async function EquipmentContent({ locale }: { locale: Locale }) {
  const t = getMessages(locale);
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    return (
      <div className="mt-8 rounded-[1.75rem] bg-tint-sun p-6">
        <p className="text-lg font-bold">{t.equipmentLogin}</p>
        <Link href={`/${locale}/login`} className={`${buttonVariants()} mt-4`}>{t.login}</Link>
      </div>
    );
  }
  const items = await getOwnedEquipment(session.user.id);
  if (items.length === 0) {
    return (
      <div className="mt-8 rounded-[1.75rem] bg-tint-sky p-6">
        <p className="text-lg font-bold">{t.equipmentEmpty}</p>
        <Link href={`/${locale}/sell`} className={`${buttonVariants()} mt-4`}>{t.publish}</Link>
      </div>
    );
  }
  const dateFormat = new Intl.DateTimeFormat(intlLocale[locale], { dateStyle: "medium" });
  const actionOptions = Object.entries(t.actions).map(([value, label]) => ({ value, label }));
  const formLabels = {
    action: t.entryAction, date: t.entryDate, returnDate: t.entryReturn,
    recipient: t.entryRecipient, save: t.entrySave, invalid: t.entryInvalid, rate: t.tooMany,
  };
  return (
    <ul className="mt-8 flex flex-col gap-4">
      {items.map((item) => (
        <li key={item.id} className="rounded-[1.75rem] bg-tint-mint p-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-xl font-extrabold">{stripDemoPrefix(item.name)}</h2>
            <span className="rounded-full bg-ink px-3 py-1 text-xs font-bold text-paper">{t.statusLabels[item.status]}</span>
          </div>
          <p className="mt-1 text-sm opacity-70">
            {item.categoryName} · {t.serialNumber}: <span className="font-mono font-bold">{item.serialNumber}</span>
          </p>

          {item.entries.length > 0 && (
            <ol className="mt-4 space-y-2">
              {item.entries.map((e) => (
                <li key={e.id} className="flex items-center justify-between gap-3 rounded-2xl bg-paper/70 px-4 py-2.5">
                  <div>
                    <p className="font-bold">{t.actions[e.action]} · {e.recipient}</p>
                    <p className="text-sm tabular-nums opacity-70">
                      {dateFormat.format(new Date(e.actionDate))}
                      {e.returnDate && ` → ${t.returnedOn} ${dateFormat.format(new Date(e.returnDate))}`}
                    </p>
                  </div>
                  <form action={deleteTrackingEntry}>
                    <input type="hidden" name="locale" value={locale} />
                    <input type="hidden" name="entryId" value={e.id} />
                    <button type="submit" aria-label={t.entryDelete} title={t.entryDelete} className="grid size-9 place-items-center rounded-full hover:bg-ink/10">
                      <Trash2 className="size-4" aria-hidden />
                    </button>
                  </form>
                </li>
              ))}
            </ol>
          )}

          {item.status === "stolen" ? (
            <form action={clearTheftAction} className="mt-4">
              <input type="hidden" name="locale" value={locale} />
              <input type="hidden" name="equipmentId" value={item.id} />
              <button type="submit" className={buttonVariants({ variant: "outline", size: "sm" })}>{t.theftRecovered}</button>
            </form>
          ) : (
            <details className="mt-4 rounded-2xl bg-tint-rose p-4">
              <summary className="cursor-pointer font-bold">{t.theftReport}</summary>
              <div className="mt-3">
                <TheftForm locale={locale} equipmentId={item.id} labels={{ location: t.theftLocation, description: t.theftDescription, submit: t.theftSubmit, invalid: t.theftInvalid, rate: t.tooMany, warning: t.theftWarning }} />
              </div>
            </details>
          )}

          <details className="mt-4 rounded-2xl bg-paper/70 p-4">
            <summary className="cursor-pointer font-bold">{t.addEntry}</summary>
            <div className="mt-3">
              <TrackingForm locale={locale} equipmentId={item.id} actions={actionOptions} labels={formLabels} />
            </div>
          </details>
        </li>
      ))}
    </ul>
  );
}
