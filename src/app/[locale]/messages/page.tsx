import { MessageCircle } from "lucide-react";
import { notFound } from "next/navigation";
import { isLocale } from "@/lib/i18n/config";
import { getMessages } from "@/lib/i18n/messages";

// Right-hand pane when no conversation is open. Hidden on phones, where the list takes the whole screen.
export default async function MessagesIndexPage({ params }: PageProps<"/[locale]/messages">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getMessages(locale);
  return (
    <div className="hidden h-full flex-col items-center justify-center gap-3 p-8 text-center md:flex">
      <span className="grid size-16 place-items-center rounded-full bg-tint-sun">
        <MessageCircle className="size-8" aria-hidden />
      </span>
      <p className="font-display text-2xl font-extrabold tracking-[-0.03em]">{t.chatSelect}</p>
      <p className="max-w-xs text-sm opacity-75">{t.chatSelectText}</p>
    </div>
  );
}
