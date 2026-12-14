import { and, desc, eq, ilike, or, sql } from "drizzle-orm";
import { db, schema } from "@/db";

export const listingTypes = ["sale", "rent", "trade"] as const;
export type ListingType = (typeof listingTypes)[number];

export type ListingFilters = { q?: string; type?: ListingType; category?: string };

export async function getCategories() {
  return db.select().from(schema.category).orderBy(schema.category.name);
}

export async function getListings({ q, type, category }: ListingFilters) {
  const { listing, equipment, category: cat, user } = schema;
  const escaped = q?.replace(/[%_\\]/g, "\\$&");
  return db
    .select({
      id: listing.id,
      type: listing.type,
      priceCents: listing.priceCents,
      name: equipment.name,
      description: equipment.description,
      categoryName: cat.name,
      sellerName: user.name,
      createdAt: listing.createdAt,
    })
    .from(listing)
    .innerJoin(equipment, eq(listing.equipmentId, equipment.id))
    .innerJoin(cat, eq(equipment.categoryId, cat.id))
    .innerJoin(user, eq(equipment.ownerId, user.id))
    .where(
      and(
        eq(listing.status, "active"),
        type ? eq(listing.type, type) : undefined,
        category ? eq(cat.slug, category) : undefined,
        escaped ? or(ilike(equipment.name, `%${escaped}%`), ilike(cat.name, `%${escaped}%`)) : undefined,
      ),
    )
    .orderBy(desc(listing.createdAt))
    .limit(60);
}

export const countAllListings = async () => {
  const [row] = await db.select({ n: sql<number>`count(*)::int` }).from(schema.listing).where(eq(schema.listing.status, "active"));
  return row.n;
};
