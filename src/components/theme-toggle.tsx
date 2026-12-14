"use client";
import { Moon, Sun } from "lucide-react";
import { useSyncExternalStore } from "react";
import { THEME_STORAGE_KEY, type Theme } from "@/lib/theme";
import { cn } from "@/lib/utils";

const subscribe = (notify: () => void) => {
  const observer = new MutationObserver(notify);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
};
const readTheme = (): Theme => (document.documentElement.dataset.theme === "dark" ? "dark" : "light");

function applyTheme(next: Theme) {
  document.documentElement.dataset.theme = next;
  try { localStorage.setItem(THEME_STORAGE_KEY, next); } catch { /* private mode: keep the choice for this visit only */ }
}

export function ThemeToggle({ labels }: { labels: { theme: string; light: string; dark: string } }) {
  const theme = useSyncExternalStore(subscribe, readTheme, () => "light" as Theme);
  const options = [
    { value: "light" as const, label: labels.light, Icon: Sun },
    { value: "dark" as const, label: labels.dark, Icon: Moon },
  ];
  return (
    <div role="group" aria-label={labels.theme} className="inline-flex rounded-full border-2 border-ink p-0.5">
      {options.map(({ value, label, Icon }) => (
        <button
          key={value}
          type="button"
          aria-pressed={theme === value}
          onClick={() => applyTheme(value)}
          className={cn(
            "inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-sm font-bold transition-colors",
            theme === value ? "bg-ink text-paper" : "hover:bg-ink/10",
          )}
        >
          <Icon className="size-4" aria-hidden />
          {label}
        </button>
      ))}
    </div>
  );
}

// Compact one-button version for the navbar: shows the theme you would switch to.
export function ThemeIconButton({ labels }: { labels: { light: string; dark: string } }) {
  const theme = useSyncExternalStore(subscribe, readTheme, () => "light" as Theme);
  const next: Theme = theme === "dark" ? "light" : "dark";
  const Icon = next === "dark" ? Moon : Sun;
  return (
    <button
      type="button"
      onClick={() => applyTheme(next)}
      aria-label={next === "dark" ? labels.dark : labels.light}
      title={next === "dark" ? labels.dark : labels.light}
      className="grid size-9 place-items-center rounded-full transition-colors hover:bg-ink/10"
    >
      <Icon className="size-[18px]" aria-hidden />
    </button>
  );
}
