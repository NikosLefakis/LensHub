import { and, asc, desc, eq, inArray } from "drizzle-orm";
import { db, schema } from "@/db";

const { equipment, trackingEntry, category } = schema;

export async function getOwnedEquipment(ownerId: string) {
  const items = await db
    .select({
      id: equipment.id,
      name: equipment.name,
      serialNumber: equipment.serialNumber,
      status: equipment.status,
      categoryName: category.name,
    })
    .from(equipment)
    .innerJoin(category, eq(equipment.categoryId, category.id))
    .where(eq(equipment.ownerId, ownerId))
    .orderBy(asc(equipment.name));
  if (items.length === 0) return [];
  const entries = await db
    .select()
    .from(trackingEntry)
    .where(inArray(trackingEntry.equipmentId, items.map((i) => i.id)))
    .orderBy(desc(trackingEntry.actionDate), desc(trackingEntry.createdAt));
  return items.map((item) => ({ ...item, entries: entries.filter((e) => e.equipmentId === item.id) }));
}

export async function ownsEquipment(equipmentId: string, ownerId: string) {
  const [row] = await db
    .select({ id: equipment.id })
    .from(equipment)
    .where(and(eq(equipment.id, equipmentId), eq(equipment.ownerId, ownerId)));
  return Boolean(row);
}

export async function ownsEntry(entryId: string, ownerId: string) {
  const [row] = await db
    .select({ id: trackingEntry.id })
    .from(trackingEntry)
    .innerJoin(equipment, eq(trackingEntry.equipmentId, equipment.id))
    .where(and(eq(trackingEntry.id, entryId), eq(equipment.ownerId, ownerId)));
  return Boolean(row);
}
