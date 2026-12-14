"use client";
import { Search } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Avatar } from "@/components/avatar";
import { formatListTime } from "@/lib/chat-time";
import { foldText } from "@/lib/search";
import { cn } from "@/lib/utils";

export type ConversationItem = {
  id: string;
  name: string;
  avatarKey: string | null;
  listingName: string;
  preview: string;
  lastAt: string | null;
  lastMine: boolean;
  unread: number;
};

type Props = {
  locale: string;
  items: ConversationItem[];
  labels: { title: string; search: string; you: string; empty: string; emptyText: string };
};

export function ConversationList({ locale, items, labels }: Props) {
  const pathname = usePathname();
  const [query, setQuery] = useState("");
  const activeId = pathname.match(/\/messages\/([^/]+)/)?.[1] ?? null;
  const now = new Date();
  const needle = foldText(query.trim());
  const visible = needle ? items.filter((c) => foldText(`${c.name} ${c.listingName}`).includes(needle)) : items;

  return (
    // On phones the list and the open conversation take turns; from md up they sit side by side.
    <aside className={cn("min-h-0 flex-col border-ink/10 md:flex md:border-r", activeId ? "hidden" : "flex")}>
      <div className="border-b border-ink/10 p-4">
        <h1 className="font-display text-2xl font-extrabold tracking-[-0.03em]">{labels.title}</h1>
        {items.length > 0 && (
          <div className="relative mt-3">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={labels.search}
              aria-label={labels.search}
              className="h-10 w-full rounded-full bg-sunken pl-10 pr-3 text-sm outline-none placeholder:text-muted focus-visible:outline-none focus-within:ring-2 focus-within:ring-ink"
            />
          </div>
        )}
      </div>

      {items.length === 0 ? (
        <div className="p-6">
          <p className="font-bold">{labels.empty}</p>
          <p className="mt-1 text-sm opacity-80">{labels.emptyText}</p>
        </div>
      ) : (
        <ul className="min-h-0 flex-1 overflow-y-auto p-2">
          {visible.map((c) => {
            const active = c.id === activeId;
            const unread = active ? 0 : c.unread;
            return (
              <li key={c.id}>
                <Link
                  href={`/${locale}/messages/${c.id}`}
                  aria-current={active ? "page" : undefined}
                  className={cn("flex items-center gap-3 rounded-2xl px-3 py-3 transition-colors", active ? "bg-tint-sun" : "hover:bg-ink/5")}
                >
                  <Avatar name={c.name} avatarKey={c.avatarKey} size="md" />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-baseline justify-between gap-2">
                      <span className={cn("truncate", unread ? "font-extrabold" : "font-bold")}>{c.name}</span>
                      {c.lastAt && (
                        <time suppressHydrationWarning className="shrink-0 text-xs tabular-nums opacity-60" dateTime={c.lastAt}>
                          {formatListTime(new Date(c.lastAt), locale, now)}
                        </time>
                      )}
                    </span>
                    <span className="block truncate text-xs opacity-60">{c.listingName}</span>
                    <span className="flex items-center justify-between gap-2">
                      <span className={cn("truncate text-sm", unread ? "font-bold" : "opacity-75")}>
                        {c.lastMine && `${labels.you}: `}{c.preview}
                      </span>
                      {unread > 0 && (
                        <span className="grid min-w-5 shrink-0 place-items-center rounded-full bg-ink px-1.5 text-xs font-bold leading-5 text-paper">
                          {unread}
                        </span>
                      )}
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </aside>
  );
}
