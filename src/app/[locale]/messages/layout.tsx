import { headers } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ConversationList, type ConversationItem } from "@/components/conversation-list";
import { buttonVariants } from "@/components/ui/button";
import { auth } from "@/lib/auth";
import { isLocale, type Locale } from "@/lib/i18n/config";
import { getMessages } from "@/lib/i18n/messages";
import { getInbox } from "@/lib/queries/messages";

// Two panes like Messenger: conversations on the left, the open conversation (children) on the right.
export default async function MessagesLayout({ children, params }: LayoutProps<"/[locale]/messages">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return (
    <div className="mx-auto w-full max-w-6xl px-3 py-4 sm:px-6 sm:py-6">
      <div className="grid h-[calc(100dvh-9.5rem)] min-h-[32rem] overflow-hidden rounded-[1.75rem] bg-surface shadow-[0_0_0_1px_var(--color-line)] md:grid-cols-[21rem_minmax(0,1fr)]">
        <Suspense fallback={<div className="animate-pulse bg-sunken md:border-r md:border-ink/10" aria-hidden />}>
          <Conversations locale={locale} />
        </Suspense>
        <section className="flex min-h-0 min-w-0 flex-col">{children}</section>
      </div>
    </div>
  );
}

async function Conversations({ locale }: { locale: Locale }) {
  const t = getMessages(locale);
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    return (
      <aside className="p-6">
        <h1 className="text-lg font-bold">{t.inboxLogin}</h1>
        <Link href={`/${locale}/login`} className={`${buttonVariants()} mt-4`}>{t.login}</Link>
      </aside>
    );
  }
  const inbox = await getInbox(session.user.id);
  const items: ConversationItem[] = inbox.map((c) => ({
    id: c.id,
    name: c.otherName,
    avatarKey: c.otherAvatarKey,
    listingName: c.listingName.startsWith("DEMO ") ? c.listingName.slice(5) : c.listingName,
    preview: c.lastBody || (c.lastAttachment === "image" ? `📷 ${t.chatPhoto}` : c.lastAttachment ? `📎 ${t.chatFile}` : ""),
    lastAt: c.lastAt ? new Date(c.lastAt).toISOString() : null,
    lastMine: c.lastMine,
    unread: c.unread,
  }));
  return (
    <ConversationList
      locale={locale}
      items={items}
      labels={{ title: t.inboxTitle, search: t.search, you: t.chatYou, empty: t.inboxEmpty, emptyText: t.inboxEmptyText }}
    />
  );
}
