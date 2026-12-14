import { and, desc, eq, sql } from "drizzle-orm";
import { db, schema } from "@/db";

const { equipment, listing, theftReport } = schema;

export async function reportTheft(equipmentId: string, reporterId: string, location: string, description: string) {
  await db.transaction(async (tx) => {
    await tx.insert(theftReport).values({ equipmentId, reporterId, location, description });
    await tx.update(equipment).set({ status: "stolen" }).where(eq(equipment.id, equipmentId));
    await tx.update(listing).set({ status: "closed" }).where(and(eq(listing.equipmentId, equipmentId), eq(listing.status, "active")));
  });
}

// The report row stays as history; only the flag is cleared.
export async function clearTheftFlag(equipmentId: string) {
  await db.update(equipment).set({ status: "owned" }).where(and(eq(equipment.id, equipmentId), eq(equipment.status, "stolen")));
}

// Public lookup: reveals only whether a serial is flagged and when, never who owns it.
export async function lookupSerial(serial: string) {
  const [row] = await db
    .select({
      status: equipment.status,
      reportedAt: sql<Date | null>`(select max(reported_at) from theft_report t where t.equipment_id = ${equipment.id})`,
    })
    .from(equipment)
    .where(sql`lower(${equipment.serialNumber}) = lower(${serial})`)
    .limit(1);
  return { stolen: row?.status === "stolen", reportedAt: row?.status === "stolen" ? row.reportedAt : null };
}
