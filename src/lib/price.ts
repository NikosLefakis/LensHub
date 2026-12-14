// Parses a euro amount typed by a user ("350,50" or "350.5") into integer cents; null when invalid.
export const MAX_PRICE_EUROS = 1_000_000;

export function parseEuroToCents(input: string): number | null {
  const euros = Number(input.trim().replace(",", "."));
  if (!Number.isFinite(euros) || euros <= 0 || euros > MAX_PRICE_EUROS) return null;
  return Math.round(euros * 100);
}
