import type { MetadataRoute } from "next";
import { cacheLife } from "next/cache";
import { locales } from "@/lib/i18n/config";
import { getSitemapListings } from "@/lib/queries/listings";
import { siteUrl } from "@/lib/site-url";

const staticPaths = ["", "/stolen", "/sell"];

// Every page exists in each language; `alternates` tells search engines which is which.
const entry = (path: string, lastModified?: Date): MetadataRoute.Sitemap =>
  locales.map((locale) => ({
    url: `${siteUrl}/${locale}${path}`,
    lastModified,
    alternates: { languages: Object.fromEntries(locales.map((l) => [l, `${siteUrl}/${l}${path}`])) },
  }));

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  "use cache";
  cacheLife("hours");
  const listings = await getSitemapListings();
  return [
    ...staticPaths.flatMap((path) => entry(path)),
    ...listings.flatMap((l) => entry(`/listing/${l.id}`, l.createdAt)),
  ];
}
