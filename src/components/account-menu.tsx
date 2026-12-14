"use client";
import { ChevronDown, LogOut, MessageCircle, UserRound, Camera } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { Avatar } from "@/components/avatar";
import { useDismiss } from "@/components/use-dismiss";
import { signOut } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

type Me = { name: string; avatarKey: string | null; unread: number };
type Labels = { account: string; messages: string; profile: string; equipment: string; logout: string };

const POLL_MS = 30_000;
const iconButton = "relative grid size-10 shrink-0 place-items-center rounded-full transition-colors hover:bg-ink/10";
const menuItem = "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[15px] font-bold transition-colors hover:bg-ink/10";

// Signed-in part of the navbar: messages shortcut with unread badge, then the account menu.
export function AccountMenu({ locale, labels }: { locale: string; labels: Labels }) {
  const router = useRouter();
  const pathname = usePathname();
  const [me, setMe] = useState<Me | null>(null);
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useDismiss(open, root, close);

  // Refresh on every navigation (reading a thread clears the badge) and every 30 s while the tab is visible.
  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      const res = await fetch("/api/me", { cache: "no-store" }).catch(() => null);
      if (!cancelled && res?.ok) setMe(await res.json());
    };
    load();
    const id = setInterval(() => document.visibilityState === "visible" && load(), POLL_MS);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, [pathname]);

  const unread = me?.unread ?? 0;
  return (
    <div className="flex items-center gap-1">
      <Link href={`/${locale}/messages`} className={iconButton} aria-label={unread ? `${labels.messages} (${unread})` : labels.messages} title={labels.messages}>
        <MessageCircle className="size-5" aria-hidden />
        {unread > 0 && (
          <span className="anim-badge absolute right-0.5 top-0.5 grid min-w-4 place-items-center rounded-full bg-danger px-1 text-[10px] font-extrabold leading-4 text-paper">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </Link>

      <div ref={root} className="relative">
        <button
          type="button"
          aria-haspopup="menu"
          aria-expanded={open}
          aria-label={labels.account}
          onClick={() => setOpen((v) => !v)}
          className="flex h-10 items-center gap-1.5 rounded-full pl-1 pr-2 transition-colors hover:bg-ink/10"
        >
          <Avatar name={me?.name ?? "?"} avatarKey={me?.avatarKey} size="sm" />
          <ChevronDown className={cn("size-4 transition-transform", open && "rotate-180")} aria-hidden />
        </button>
        {open && (
          <div role="menu" className="anim-pop absolute right-0 top-12 z-50 w-60 rounded-2xl bg-surface p-2 shadow-[0_12px_40px_-8px_rgba(35,31,32,0.35)] ring-1 ring-ink/10">
            <p className="truncate px-3 pb-2 pt-1 text-sm font-extrabold opacity-70">{me?.name}</p>
            <Link role="menuitem" href={`/${locale}/profile`} onClick={close} className={menuItem}><UserRound className="size-4" aria-hidden />{labels.profile}</Link>
            <Link role="menuitem" href={`/${locale}/equipment`} onClick={close} className={menuItem}><Camera className="size-4" aria-hidden />{labels.equipment}</Link>
            <div className="my-1 h-px bg-ink/10" />
            <button
              type="button"
              role="menuitem"
              className={menuItem}
              onClick={async () => {
                await signOut();
                close();
                router.push(`/${locale}`);
                router.refresh();
              }}
            >
              <LogOut className="size-4" aria-hidden />{labels.logout}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
