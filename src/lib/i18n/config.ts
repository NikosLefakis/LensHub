export const locales = ["el", "en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "el";
export const isLocale = (value: string): value is Locale => (locales as readonly string[]).includes(value);
export const intlLocale: Record<Locale, string> = { el: "el-GR", en: "en-GB" };
