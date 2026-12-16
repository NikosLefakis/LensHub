import { and, asc, desc, eq, ilike, or, sql, type SQLWrapper } from "drizzle-orm";
import { db, schema } from "@/db";
import { expandTerm, searchWords, SQL_FOLD_FROM, SQL_FOLD_TO } from "@/lib/search";

export const listingTypes = ["sale", "rent", "trade"] as const;
export type ListingType = (typeof listingTypes)[number];

export type ListingFilters = { q?: string; type?: ListingType; category?: string; sellerId?: string };

export async function getCategories() {
  return db.select().from(schema.category).orderBy(schema.category.name);
}

const fold = (column: SQLWrapper) => sql`translate(${column}, ${SQL_FOLD_FROM}, ${SQL_FOLD_TO})`;
const escapeLike = (term: string) => term.replace(/[%_\\]/g, "\\$&");

// Every typed word must match the name, description or category (its synonyms count too).
function searchConditions(q?: string) {
  const { equipment, category: cat } = schema;
  return searchWords(q ?? "").map((word) =>
    or(
      ...expandTerm(word).flatMap((term) => {
        const pattern = `%${escapeLike(term)}%`;
        return [ilike(fold(equipment.name), pattern), ilike(fold(equipment.description), pattern), ilike(fold(cat.name), pattern)];
      }),
    ),
  );
}

export async function getListings({ q, type, category, sellerId }: ListingFilters) {
  const { listing, equipment, equipmentImage, category: cat, user } = schema;
  return db
    .select({
      id: listing.id,
      type: listing.type,
      priceCents: listing.priceCents,
      name: equipment.name,
      description: equipment.description,
      categoryName: cat.name,
      categorySlug: cat.slug,
      sellerName: user.name,
      coverKey: equipmentImage.storageKey,
      createdAt: listing.createdAt,
    })
    .from(listing)
    .innerJoin(equipment, eq(listing.equipmentId, equipment.id))
    .innerJoin(cat, eq(equipment.categoryId, cat.id))
    .innerJoin(user, eq(equipment.ownerId, user.id))
    .leftJoin(equipmentImage, and(eq(equipmentImage.equipmentId, equipment.id), eq(equipmentImage.position, 0)))
    .where(
      and(
        eq(listing.status, "active"),
        type ? eq(listing.type, type) : undefined,
        category ? eq(cat.slug, category) : undefined,
        sellerId ? eq(equipment.ownerId, sellerId) : undefined,
        ...searchConditions(q),
      ),
    )
    .orderBy(desc(listing.createdAt))
    .limit(60);
}

export const countAllListings = async () => {
  const [row] = await db.select({ n: sql<number>`count(*)::int` }).from(schema.listing).where(eq(schema.listing.status, "active"));
  return row.n;
};

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// For the sitemap: every active listing, newest first (capped to the protocol's 50,000-URL file limit).
export async function getSitemapListings() {
  return db
    .select({ id: schema.listing.id, createdAt: schema.listing.createdAt })
    .from(schema.listing)
    .where(eq(schema.listing.status, "active"))
    .orderBy(desc(schema.listing.createdAt))
    .limit(50_000);
}

export async function getListing(id: string) {
  if (!uuidPattern.test(id)) return null;
  const { listing, equipment, category: cat, user, trackingEntry } = schema;
  const [row] = await db
    .select({
      id: listing.id,
      type: listing.type,
      priceCents: listing.priceCents,
      createdAt: listing.createdAt,
      equipmentId: equipment.id,
      sellerId: equipment.ownerId,
      name: equipment.name,
      description: equipment.description,
      serialNumber: equipment.serialNumber,
      categoryName: cat.name,
      categorySlug: cat.slug,
      sellerName: sql<string>`coalesce(nullif(${user.nickname}, ''), ${user.name})`,
      sellerAvatarKey: user.avatarKey,
      sellerCity: user.city,
    })
    .from(listing)
    .innerJoin(equipment, eq(listing.equipmentId, equipment.id))
    .innerJoin(cat, eq(equipment.categoryId, cat.id))
    .innerJoin(user, eq(equipment.ownerId, user.id))
    .where(and(eq(listing.id, id), eq(listing.status, "active")))
    .limit(1);
  if (!row) return null;
  const history = await db
    .select()
    .from(trackingEntry)
    .where(eq(trackingEntry.equipmentId, row.equipmentId))
    .orderBy(desc(trackingEntry.actionDate));
  const images = await db
    .select({ storageKey: schema.equipmentImage.storageKey })
    .from(schema.equipmentImage)
    .where(eq(schema.equipmentImage.equipmentId, row.equipmentId))
    .orderBy(asc(schema.equipmentImage.position));
  return { ...row, history, images };
}
