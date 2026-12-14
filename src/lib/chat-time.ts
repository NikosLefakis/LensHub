const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
const DAY_MS = 86_400_000;

// Whole calendar days between two moments, in the viewer's own time zone.
export const daysBetween = (earlier: Date, later: Date) => Math.round((startOfDay(later) - startOfDay(earlier)) / DAY_MS);

// Groups messages under one separator per calendar day.
export const dayKey = (d: Date) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;

// Short label for the conversation list: the time today, the weekday this week, otherwise the date.
export function formatListTime(date: Date, locale: string, now: Date): string {
  const days = daysBetween(date, now);
  if (days <= 0) return new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit" }).format(date);
  if (days < 7) return new Intl.DateTimeFormat(locale, { weekday: "short" }).format(date);
  return new Intl.DateTimeFormat(locale, { day: "numeric", month: "short" }).format(date);
}

export function formatDayLabel(date: Date, locale: string, now: Date, labels: { today: string; yesterday: string }): string {
  const days = daysBetween(date, now);
  if (days <= 0) return labels.today;
  if (days === 1) return labels.yesterday;
  return new Intl.DateTimeFormat(locale, { dateStyle: "medium" }).format(date);
}

export const formatClock = (date: Date, locale: string) =>
  new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit" }).format(date);
