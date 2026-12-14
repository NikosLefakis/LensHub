import { and, asc, desc, eq, ilike, or, sql } from "drizzle-orm";
import { db, schema } from "@/db";

export const listingTypes = ["sale", "rent", "trade"] as const;
export type ListingType = (typeof listingTypes)[number];

export type ListingFilters = { q?: string; type?: ListingType; category?: string };

export async function getCategories() {
  return db.select().from(schema.category).orderBy(schema.category.name);
}

export async function getListings({ q, type, category }: ListingFilters) {
  const { listing, equipment, equipmentImage, category: cat, user } = schema;
  const escaped = q?.replace(/[%_\\]/g, "\\$&");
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

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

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
      sellerName: user.name,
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
