import Link from "next/link";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { SellForm } from "@/components/sell-form";
import { buttonVariants } from "@/components/ui/button";
import { auth } from "@/lib/auth";
import { isLocale, type Locale } from "@/lib/i18n/config";
import { getMessages } from "@/lib/i18n/messages";
import { getCategories } from "@/lib/queries/listings";

export default async function SellPage({ params }: PageProps<"/[locale]/sell">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getMessages(locale);
  return (
    <div className="mx-auto w-full max-w-xl px-4 py-10 sm:py-14">
      <h1 className="font-display text-4xl font-extrabold tracking-[-0.04em]">{t.sellTitle}</h1>
      <p className="mt-2 text-lg">{t.sellText}</p>
      <Suspense fallback={<div className="mt-8 h-96 animate-pulse rounded-[1.75rem] bg-sunken" aria-hidden />}>
        <SellContent locale={locale} />
      </Suspense>
    </div>
  );
}

async function SellContent({ locale }: { locale: Locale }) {
  const t = getMessages(locale);
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    return (
      <div className="mt-8 rounded-[1.75rem] bg-tint-sun p-6">
        <p className="text-lg font-bold">{t.loginToSell}</p>
        <Link href={`/${locale}/login`} className={`${buttonVariants()} mt-4`}>{t.login}</Link>
      </div>
    );
  }
  const categories = (await getCategories()).map(({ id, name }) => ({ id, name }));
  const { fieldCategory, fieldName, fieldSerial, fieldDescription, fieldType, fieldPrice, fieldPriceDay, submitListing, serialTaken, invalidForm, genericError, tooMany, photosLabel, photosDrop, photosHint, photoRemove, photoInvalid, sale, rent, trade, loginToSell } = t;
  return (
    <SellForm
      locale={locale}
      categories={categories}
      t={{ fieldCategory, fieldName, fieldSerial, fieldDescription, fieldType, fieldPrice, fieldPriceDay, submitListing, serialTaken, invalidForm, genericError, tooMany, photosLabel, photosDrop, photosHint, photoRemove, photoInvalid, sale, rent, trade, loginToSell }}
    />
  );
}
