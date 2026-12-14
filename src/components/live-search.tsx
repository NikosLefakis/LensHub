"use client";
import { Loader2, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const DEBOUNCE_MS = 300;

type Props = {
  locale: string;
  initialQuery: string;
  type: string;
  category: string;
  labels: { placeholder: string; search: string };
};

// Updates the URL while the user types, so the server-rendered list follows without pressing Search.
export function LiveSearch({ locale, initialQuery, type, category, labels }: Props) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);
  const [pending, startTransition] = useTransition();
  const lastPushed = useRef(initialQuery.trim());

  const hrefFor = (value: string) => {
    const params = new URLSearchParams();
    if (value) params.set("q", value);
    if (type) params.set("type", type);
    if (category) params.set("category", category);
    const qs = params.toString();
    return `/${locale}${qs ? `?${qs}` : ""}`;
  };

  useEffect(() => {
    const value = query.trim();
    if (value === lastPushed.current) return;
    const id = setTimeout(() => {
      lastPushed.current = value;
      startTransition(() => router.replace(hrefFor(value), { scroll: false }));
    }, DEBOUNCE_MS);
    return () => clearTimeout(id);
    // hrefFor only reads props that change together with a navigation
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  return (
    <form
      action={`/${locale}`}
      role="search"
      className="mt-4 flex max-w-xl gap-1.5 rounded-full bg-surface p-1.5 focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ink"
      onSubmit={(e) => {
        e.preventDefault();
        lastPushed.current = query.trim();
        startTransition(() => router.replace(hrefFor(query.trim()), { scroll: false }));
      }}
    >
      <div className="relative flex-1">
        {pending ? (
          <Loader2 className="absolute left-4 top-1/2 size-4 -translate-y-1/2 animate-spin text-muted" aria-hidden />
        ) : (
          <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
        )}
        <input
          name="q"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={labels.placeholder}
          aria-label={labels.search}
          type="search"
          autoComplete="off"
          maxLength={80}
          className="h-11 w-full appearance-none rounded-full bg-transparent text-ink pl-10 pr-3 text-base outline-none focus-visible:outline-none placeholder:text-muted [&::-webkit-search-cancel-button]:appearance-none"
        />
      </div>
      {type && <input type="hidden" name="type" value={type} />}
      {category && <input type="hidden" name="category" value={category} />}
      <button type="submit" className={cn(buttonVariants({ variant: "dark" }))}>{labels.search}</button>
    </form>
  );
}
