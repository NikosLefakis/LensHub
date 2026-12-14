import { ArrowLeft } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AutoRefresh } from "@/components/auto-refresh";
import { Avatar } from "@/components/avatar";
import { ChatComposer } from "@/components/chat-composer";
import { stripDemoPrefix } from "@/components/listing-card";
import { ThreadBody } from "@/components/thread-body";
import { buttonVariants } from "@/components/ui/button";
import { auth } from "@/lib/auth";
import { isLocale, type Locale } from "@/lib/i18n/config";
import { getMessages } from "@/lib/i18n/messages";
import { getThread, MAX_MESSAGE_LENGTH } from "@/lib/queries/messages";
import { imageUrl } from "@/lib/storage-url";
import { sendMessage } from "../actions";

export default function ThreadPage({ params }: PageProps<"/[locale]/messages/[id]">) {
  return (
    <Suspense fallback={<div className="h-full animate-pulse bg-sunken" aria-hidden />}>
      <ThreadContent params={params} />
    </Suspense>
  );
}

async function ThreadContent({ params }: { params: PageProps<"/[locale]/messages/[id]">["params"] }) {
  const { locale, id } = await params;
  if (!isLocale(locale)) notFound();
  const t = getMessages(locale);
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    return (
      <div className="p-6">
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
  const listingName = stripDemoPrefix(thread.listingName);
  return (
    <>
      <header className="flex items-center gap-3 border-b border-ink/10 px-3 py-3 sm:px-5">
        <Link href={`/${locale}/messages`} aria-label={t.chatBack} className="grid size-10 place-items-center rounded-full hover:bg-ink/10 md:hidden">
          <ArrowLeft className="size-5" aria-hidden />
        </Link>
        <Link href={`/${locale}/u/${thread.otherId}`} className="flex min-w-0 items-center gap-3 rounded-2xl pr-2 hover:opacity-80">
          <Avatar name={thread.otherName} avatarKey={thread.otherAvatarKey} size="md" />
          <span className="truncate text-lg font-extrabold tracking-tight">{thread.otherName}</span>
        </Link>
        <Link
          href={`/${locale}/listing/${thread.listingId}`}
          className="ml-auto flex min-w-0 max-w-[45%] items-center gap-2 rounded-full bg-tint-sun py-1 pl-1 pr-3 text-sm font-bold hover:opacity-80"
        >
          {thread.listingCover && (
            <Image src={imageUrl(thread.listingCover, "thumb")} alt="" width={32} height={32} unoptimized className="size-8 shrink-0 rounded-full object-cover" />
          )}
          <span className="truncate">{listingName}</span>
        </Link>
      </header>

      <ThreadBody
        locale={locale}
        messages={thread.messages.map((m) => ({ id: m.id, body: m.body, createdAt: m.createdAt.toISOString(), mine: m.mine, seen: m.readAt !== null, attachments: m.attachments }))}
        labels={{ today: t.chatToday, yesterday: t.chatYesterday, seen: t.chatSeen }}
      />

      <ChatComposer
        action={sendMessage}
        locale={locale}
        conversationId={id}
        maxLength={MAX_MESSAGE_LENGTH}
        labels={{ placeholder: t.chatWrite, send: t.chatSendLabel, invalid: t.messageInvalid, rate: t.tooMany, attach: t.chatAttach, remove: t.chatRemoveFile, fileError: t.chatFileError }}
      />
      <AutoRefresh />
    </>
  );
}
