import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AutoRefresh } from "@/components/auto-refresh";
import { MessageForm } from "@/components/message-form";
import { stripDemoPrefix } from "@/components/listing-card";
import { buttonVariants } from "@/components/ui/button";
import { auth } from "@/lib/auth";
import { intlLocale, isLocale, type Locale } from "@/lib/i18n/config";
import { getMessages } from "@/lib/i18n/messages";
import { getThread, MAX_MESSAGE_LENGTH } from "@/lib/queries/messages";
import { cn } from "@/lib/utils";
import { sendMessage } from "../actions";

export default function ThreadPage({ params }: PageProps<"/[locale]/messages/[id]">) {
  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-8 sm:py-12">
      <Suspense fallback={<div className="h-96 animate-pulse rounded-[1.75rem] bg-sunken" aria-hidden />}>
        <ThreadContent params={params} />
      </Suspense>
    </div>
  );
}

async function ThreadContent({ params }: { params: PageProps<"/[locale]/messages/[id]">["params"] }) {
  const { locale, id } = await params;
  if (!isLocale(locale)) notFound();
  const t = getMessages(locale);
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    return (
      <div className="rounded-[1.75rem] bg-tint-sun p-6">
        <p className="text-lg font-bold">{t.inboxLogin}</p>
        <Link href={`/${locale}/login`} className={`${buttonVariants()} mt-4`}>{t.login}</Link>
      </div>
    );
  }
  const thread = await getThread(id, session.user.id);
  if (!thread) notFound();
  return <Thread locale={locale} id={id} thread={thread} />;
}

function Thread({ locale, id, thread }: { locale: Locale; id: string; thread: NonNullable<Awaited<ReturnType<typeof getThread>>> }) {
  const t = getMessages(locale);
  const timeFormat = new Intl.DateTimeFormat(intlLocale[locale], { dateStyle: "medium", timeStyle: "short" });
  return (
    <>
      <Link href={`/${locale}/messages`} className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-bold hover:bg-ink/10">
        <ArrowLeft className="size-4" aria-hidden />
        {t.backToInbox}
      </Link>
      <header className="mt-2">
        <h1 className="font-display text-3xl font-extrabold tracking-[-0.04em]">{thread.otherName}</h1>
        <p className="mt-1 text-sm">
          {t.aboutListing}:{" "}
          <Link href={`/${locale}/listing/${thread.listingId}`} className="font-bold underline underline-offset-4">
            {stripDemoPrefix(thread.listingName)}
          </Link>
        </p>
      </header>

      <ol className="mt-6 flex flex-col gap-3" aria-live="polite">
        {thread.messages.map((m) => (
          <li key={m.id} className={cn("flex flex-col", m.mine ? "items-end" : "items-start")}>
            <p
              className={cn(
                "max-w-[85%] whitespace-pre-line break-words rounded-[1.5rem] px-4 py-2.5",
                m.mine ? "rounded-br-md bg-ink text-paper" : "rounded-bl-md bg-tint-sky",
              )}
            >
              {m.body}
            </p>
            <time className="mt-1 px-2 text-xs tabular-nums opacity-60" dateTime={m.createdAt.toISOString()}>
              {timeFormat.format(m.createdAt)}
            </time>
          </li>
        ))}
      </ol>

      <div className="mt-8">
        <MessageForm
          action={sendMessage}
          locale={locale}
          targetId={id}
          placeholder={t.replyPlaceholder}
          submitLabel={t.contactSend}
          errorLabel={t.messageInvalid}
          rateLabel={t.tooMany}
          maxLength={MAX_MESSAGE_LENGTH}
        />
      </div>
      <AutoRefresh />
    </>
  );
}
