import Link from "next/link";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { buttonVariants } from "@/components/ui/button";
import { stripDemoPrefix } from "@/components/listing-card";
import { auth } from "@/lib/auth";
import { intlLocale, isLocale, type Locale } from "@/lib/i18n/config";
import { getMessages } from "@/lib/i18n/messages";
import { getInbox } from "@/lib/queries/messages";

export default async function InboxPage({ params }: PageProps<"/[locale]/messages">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getMessages(locale);
  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-10 sm:py-14">
      <h1 className="font-display text-4xl font-extrabold tracking-[-0.04em]">{t.inboxTitle}</h1>
      <Suspense fallback={<div className="mt-8 h-64 animate-pulse rounded-[1.75rem] bg-sunken" aria-hidden />}>
        <InboxContent locale={locale} />
      </Suspense>
    </div>
  );
}

async function InboxContent({ locale }: { locale: Locale }) {
  const t = getMessages(locale);
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    return (
      <div className="mt-8 rounded-[1.75rem] bg-tint-sun p-6">
        <p className="text-lg font-bold">{t.inboxLogin}</p>
        <Link href={`/${locale}/login`} className={`${buttonVariants()} mt-4`}>{t.login}</Link>
      </div>
    );
  }
  const inbox = await getInbox(session.user.id);
  if (inbox.length === 0) {
    return (
      <div className="mt-8 rounded-[1.75rem] bg-tint-sky p-6">
        <p className="text-lg font-bold">{t.inboxEmpty}</p>
        <p className="mt-1">{t.inboxEmptyText}</p>
      </div>
    );
  }
  const dateFormat = new Intl.DateTimeFormat(intlLocale[locale], { dateStyle: "medium" });
  return (
    <ul className="mt-8 flex flex-col gap-3">
      {inbox.map((c) => (
        <li key={c.id}>
          <Link
            href={`/${locale}/messages/${c.id}`}
            className="block rounded-[1.5rem] bg-tint-sky p-5 transition-transform duration-300 ease-spring hover:-translate-y-0.5"
          >
            <div className="flex items-baseline justify-between gap-3">
              <p className="font-bold">{c.otherName}</p>
              {c.lastAt && <time className="text-xs tabular-nums opacity-70" dateTime={new Date(c.lastAt).toISOString()}>{dateFormat.format(new Date(c.lastAt))}</time>}
            </div>
            <p className="text-sm opacity-70">{stripDemoPrefix(c.listingName)}</p>
            <div className="mt-2 flex items-center justify-between gap-3">
              <p className="line-clamp-1">{c.lastBody}</p>
              {c.unread > 0 && (
                <span className="shrink-0 rounded-full bg-ink px-2.5 py-0.5 text-xs font-bold text-paper">
                  {c.unread} {t.unreadCount}
                </span>
              )}
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
