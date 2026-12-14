"use server";
import { randomUUID } from "node:crypto";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db, schema } from "@/db";
import { auth } from "@/lib/auth";
import { isLocale } from "@/lib/i18n/config";
import { MAX_PHOTO_BYTES, MAX_PHOTOS, processImage, type ProcessedImage } from "@/lib/images";
import { putImage } from "@/lib/storage";
import { listingTypes } from "@/lib/queries/listings";
import { parseEuroToCents } from "@/lib/price";
import { isRateLimited, limits } from "@/lib/rate-limit";

export type SellState = { error: "auth" | "invalid" | "serial" | "photo" | "rate" } | null;

const formSchema = z.object({
  categoryId: z.coerce.number().int().positive(),
  name: z.string().trim().min(3).max(120),
  serial: z.string().trim().min(3).max(64),
  description: z.string().trim().max(2000),
  type: z.enum(listingTypes),
  price: z.string().trim().max(12),
});

const isUniqueViolation = (error: unknown): boolean => {
  const code = (e: unknown) => (typeof e === "object" && e !== null && "code" in e ? (e as { code?: unknown }).code : undefined);
  const cause = typeof error === "object" && error !== null && "cause" in error ? (error as { cause?: unknown }).cause : undefined;
  return code(error) === "23505" || code(cause) === "23505";
};

export async function createListing(_prev: SellState, formData: FormData): Promise<SellState> {
  const locale = String(formData.get("locale"));
  if (!isLocale(locale)) return { error: "invalid" };

  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return { error: "auth" };
  if (isRateLimited(`listing:${session.user.id}`, limits.listing)) return { error: "rate" };

  const parsed = formSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: "invalid" };
  const { categoryId, name, serial, description, type, price } = parsed.data;

  let priceCents: number | null = null;
  if (type !== "trade") {
    priceCents = parseEuroToCents(price);
    if (priceCents === null) return { error: "invalid" };
  }

  const files = formData.getAll("photos").filter((f): f is File => f instanceof File && f.size > 0);
  if (files.length > MAX_PHOTOS || files.some((f) => f.size > MAX_PHOTO_BYTES)) return { error: "photo" };
  const processed: ProcessedImage[] = [];
  for (const file of files) {
    const image = await processImage(Buffer.from(await file.arrayBuffer()));
    if (!image) return { error: "photo" };
    processed.push(image);
  }

  // Upload first: if it fails nothing is written to the database (a failed DB insert can leave orphan files).
  const equipmentId = randomUUID();
  await Promise.all(
    processed.flatMap((image, i) => [
      putImage(`${equipmentId}/${i}.webp`, image.full),
      putImage(`${equipmentId}/${i}-thumb.webp`, image.thumb),
    ]),
  );

  let listingId: string;
  try {
    listingId = await db.transaction(async (tx) => {
      const [equipment] = await tx
        .insert(schema.equipment)
        .values({ id: equipmentId, ownerId: session.user.id, categoryId, name, serialNumber: serial, description: description || null, status: "listed" })
        .returning({ id: schema.equipment.id });
      if (processed.length > 0) {
        await tx.insert(schema.equipmentImage).values(
          processed.map((_, i) => ({ equipmentId: equipment.id, storageKey: `${equipmentId}/${i}`, position: i })),
        );
      }
      const [created] = await tx
        .insert(schema.listing)
        .values({ equipmentId: equipment.id, type, priceCents })
        .returning({ id: schema.listing.id });
      return created.id;
    });
  } catch (error) {
    if (isUniqueViolation(error)) return { error: "serial" };
    throw error;
  }
  redirect(`/${locale}/listing/${listingId}`);
}
