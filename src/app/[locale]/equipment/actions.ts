"use server";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { z } from "zod";
import { db, schema } from "@/db";
import { auth } from "@/lib/auth";
import { isLocale } from "@/lib/i18n/config";
import { ownsEntry, ownsEquipment } from "@/lib/queries/equipment";

export type EntryState = { error: "auth" | "invalid" } | { saved: number } | null;

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine((d) => !Number.isNaN(Date.parse(d)));
const entrySchema = z.object({
  equipmentId: z.uuid(),
  action: z.enum(schema.trackingAction.enumValues),
  actionDate: isoDate,
  returnDate: z.union([isoDate, z.literal("")]),
  recipient: z.string().trim().min(2).max(80),
});

export async function addTrackingEntry(_prev: EntryState, formData: FormData): Promise<EntryState> {
  const locale = String(formData.get("locale"));
  if (!isLocale(locale)) return { error: "invalid" };
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return { error: "auth" };

  const parsed = entrySchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: "invalid" };
  const { equipmentId, action, actionDate, returnDate, recipient } = parsed.data;
  if (returnDate && returnDate < actionDate) return { error: "invalid" };
  if (!(await ownsEquipment(equipmentId, session.user.id))) return { error: "invalid" };

  await db.insert(schema.trackingEntry).values({
    equipmentId, action, actionDate, recipient, returnDate: returnDate || null,
  });
  revalidatePath(`/${locale}/equipment`);
  return { saved: Date.now() };
}

export async function deleteTrackingEntry(formData: FormData) {
  const locale = String(formData.get("locale"));
  const entryId = z.uuid().safeParse(formData.get("entryId"));
  if (!isLocale(locale) || !entryId.success) return;
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session || !(await ownsEntry(entryId.data, session.user.id))) return;
  await db.delete(schema.trackingEntry).where(eq(schema.trackingEntry.id, entryId.data));
  revalidatePath(`/${locale}/equipment`);
}
