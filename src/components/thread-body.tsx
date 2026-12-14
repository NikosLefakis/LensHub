"use client";
import { FileText } from "lucide-react";
import { Fragment, useEffect, useLayoutEffect, useRef } from "react";
import { formatBytes } from "@/lib/attachments";
import { imageUrl } from "@/lib/storage-url";
import { dayKey, formatClock, formatDayLabel } from "@/lib/chat-time";
import { cn } from "@/lib/utils";

export type ThreadAttachment = { id: string; kind: "image" | "file"; storageKey: string; fileName: string; sizeBytes: number };
export type ThreadMessage = { id: string; body: string; createdAt: string; mine: boolean; seen: boolean; attachments: ThreadAttachment[] };

type Props = { locale: string; messages: ThreadMessage[]; labels: { today: string; yesterday: string; seen: string } };

const NEAR_BOTTOM_PX = 160;

export function ThreadBody({ locale, messages, labels }: Props) {
  const scroller = useRef<HTMLDivElement>(null);
  const lastCount = useRef(0);
  const now = new Date();

  // First paint jumps to the newest message; later ones scroll only if the reader was already at the bottom
  // or wrote the message themselves, so reading older messages is never interrupted.
  useLayoutEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const firstPaint = lastCount.current === 0;
    const nearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < NEAR_BOTTOM_PX;
    const newest = messages[messages.length - 1];
    if (firstPaint || nearBottom || newest?.mine) el.scrollTo({ top: el.scrollHeight, behavior: firstPaint ? "auto" : "smooth" });
    lastCount.current = messages.length;
  }, [messages]);

  // Late layout changes (fonts, the mobile keyboard) must not leave the newest message off screen.
  useEffect(() => {
    const el = scroller.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => {
      if (el.scrollHeight - el.scrollTop - el.clientHeight < NEAR_BOTTOM_PX) el.scrollTop = el.scrollHeight;
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const lastMineIndex = messages.map((m) => m.mine).lastIndexOf(true);

  return (
    <div ref={scroller} className="min-h-0 flex-1 overflow-y-auto px-4 py-5 sm:px-6" tabIndex={0} aria-label="Messages">
      <ol className="flex flex-col" aria-live="polite">
        {messages.map((m, i) => {
          const date = new Date(m.createdAt);
          const prev = messages[i - 1];
          const next = messages[i + 1];
          const newDay = !prev || dayKey(new Date(prev.createdAt)) !== dayKey(date);
          const startsGroup = newDay || prev.mine !== m.mine;
          const endsGroup = !next || next.mine !== m.mine || dayKey(new Date(next.createdAt)) !== dayKey(date);
          return (
            <Fragment key={m.id}>
              {newDay && (
                <li className="my-4 flex justify-center first:mt-0" aria-hidden>
                  <span suppressHydrationWarning className="rounded-full bg-sunken px-3 py-1 text-xs font-bold opacity-80">
                    {formatDayLabel(date, locale, now, labels)}
                  </span>
                </li>
              )}
              <li className={cn("anim-pop flex flex-col", m.mine ? "items-end origin-bottom-right" : "items-start origin-bottom-left", startsGroup ? "mt-3 first:mt-0" : "mt-0.5")}>
                {m.attachments.filter((a) => a.kind === "image").length > 0 && (
                  <div className={cn("mb-0.5 flex max-w-[82%] flex-wrap gap-1", m.mine && "justify-end")}>
                    {m.attachments.filter((a) => a.kind === "image").map((a) => (
                      <a key={a.id} href={imageUrl(a.storageKey)} target="_blank" rel="noreferrer" className="block overflow-hidden rounded-2xl">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={imageUrl(a.storageKey, "thumb")} alt={a.fileName} loading="lazy" className="size-40 object-cover transition-transform duration-300 hover:scale-105 sm:size-48" />
                      </a>
                    ))}
                  </div>
                )}
                {m.attachments.filter((a) => a.kind === "file").map((a) => (
                  <a
                    key={a.id}
                    href={`/api/attachments/${a.id}`}
                    download
                    className={cn("mb-0.5 flex max-w-[82%] items-center gap-3 rounded-2xl px-3.5 py-2.5 transition-opacity hover:opacity-85", m.mine ? "bg-ink text-paper" : "bg-tint-sky")}
                  >
                    <FileText className="size-6 shrink-0" aria-hidden />
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-bold">{a.fileName}</span>
                      <span className="block text-xs opacity-70">{formatBytes(a.sizeBytes)}</span>
                    </span>
                  </a>
                ))}
                {m.body && (
                <p
                  className={cn(
                    "max-w-[82%] whitespace-pre-line break-words px-4 py-2 text-[0.95rem] leading-snug",
                    m.mine ? "bg-ink text-paper" : "bg-tint-sky",
                    "rounded-[1.4rem]",
                    // Inside a run of messages from one person the corners facing their side square off, like Messenger.
                    m.mine
                      ? [!startsGroup && "rounded-tr-md", !endsGroup && "rounded-br-md"]
                      : [!startsGroup && "rounded-tl-md", !endsGroup && "rounded-bl-md"],
                  )}
                >
                  {m.body}
                </p>
                )}
                {(endsGroup || i === lastMineIndex) && (
                  <span suppressHydrationWarning className="mt-1 flex gap-2 px-2 text-xs tabular-nums opacity-60">
                    <time dateTime={m.createdAt}>{formatClock(date, locale)}</time>
                    {m.mine && i === lastMineIndex && m.seen && <span>· {labels.seen}</span>}
                  </span>
                )}
              </li>
            </Fragment>
          );
        })}
      </ol>
    </div>
  );
}
