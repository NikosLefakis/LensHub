// Development seed: categories (from the legacy schema) and clearly-marked DEMO listings.
// Demo photos are generated illustrations (not real photographs) rendered from the app's product art.
// Safe to run repeatedly: rows are matched by serial number.
import { hashPassword } from "better-auth/crypto";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import { artKindFor, ProductArt, type ArtKind } from "../components/product-art";
import { processImage } from "../lib/images";
import { putImage } from "../lib/storage";
import * as schema from "./schema";

const sql = postgres(process.env.DATABASE_URL!);
const db = drizzle(sql, { schema });

const categories = [
  "DSLR Cameras", "Mirrorless Cameras", "Lenses", "Tripods", "Supports & Rigs", "Lighting",
  "Memory Cards & Readers", "Action Camera Accessories", "Batteries & Chargers", "Remotes",
  "Viewfinders", "Adapters", "Grips", "Optics",
];
const slugify = (s: string) => s.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const sellers = [
  { id: "demo-seller", name: "Demo Seller", email: "demo-seller@lenshub.local" },
  { id: "demo-studio", name: "Demo Studio Athens", email: "demo-studio@lenshub.local" },
  { id: "demo-rentals", name: "Demo Rentals Thessaloniki", email: "demo-rentals@lenshub.local" },
];

type Type = "sale" | "rent" | "trade";
type Demo = { name: string; cat: string; type: Type; price: number | null; sn: string; seller: number; note: string };
const demo: Demo[] = [
  { name: "DEMO Mirrorless body, 24MP", cat: "Mirrorless Cameras", type: "sale", price: 129000, sn: "DEMO-0001", seller: 0, note: "Σε άριστη κατάσταση, με δύο μπαταρίες και φορτιστή." },
  { name: "DEMO 50mm f/1.8 prime lens", cat: "Lenses", type: "sale", price: 19900, sn: "DEMO-0002", seller: 0, note: "Φακός πορτρέτου, χωρίς γρατζουνιές στα γυαλιά." },
  { name: "DEMO Carbon travel tripod", cat: "Tripods", type: "rent", price: 1500, sn: "DEMO-0003", seller: 0, note: "Ελαφρύ, διπλώνει στα 40 εκ. Ιδανικό για ταξίδια." },
  { name: "DEMO LED panel light kit", cat: "Lighting", type: "rent", price: 2500, sn: "DEMO-0004", seller: 0, note: "Δύο πάνελ με ρύθμιση θερμοκρασίας και τρίποδα." },
  { name: "DEMO 70-200mm f/2.8 zoom lens", cat: "Lenses", type: "trade", price: null, sn: "DEMO-0005", seller: 0, note: "Ανταλλάσσεται με φακό ευρείας γωνίας ή σώμα μηχανής." },
  { name: "DEMO Cinema cage and handles", cat: "Supports & Rigs", type: "sale", price: 8900, sn: "DEMO-0006", seller: 0, note: "Κλωβός με δύο χειρολαβές και σημεία στήριξης 1/4 ίντσας." },
  { name: "DEMO DSLR body, 32MP", cat: "DSLR Cameras", type: "sale", price: 84900, sn: "DEMO-0007", seller: 1, note: "Χαμηλός αριθμός λήψεων, πλήρες κουτί και εγγύηση καταστήματος." },
  { name: "DEMO 24-70mm f/2.8 zoom lens", cat: "Lenses", type: "sale", price: 139000, sn: "DEMO-0008", seller: 1, note: "Ο βασικός φακός του γαμήλιου φωτογράφου, με σκίαστρο." },
  { name: "DEMO 35mm f/1.4 lens", cat: "Lenses", type: "rent", price: 2800, sn: "DEMO-0009", seller: 2, note: "Φωτεινός φακός για street και εσωτερικούς χώρους." },
  { name: "DEMO Mirrorless body, 45MP", cat: "Mirrorless Cameras", type: "rent", price: 6500, sn: "DEMO-0010", seller: 2, note: "Για παραγωγές υψηλής ανάλυσης. Παράδοση με κάρτα 128GB." },
  { name: "DEMO Aluminium video tripod", cat: "Tripods", type: "sale", price: 15900, sn: "DEMO-0011", seller: 1, note: "Με fluid κεφαλή και ανάστροφη χειρολαβή." },
  { name: "DEMO Two-light softbox kit", cat: "Lighting", type: "sale", price: 11900, sn: "DEMO-0012", seller: 1, note: "Δύο softbox 60x90 με στατώ και τσάντα μεταφοράς." },
  { name: "DEMO Shoulder rig with follow focus", cat: "Supports & Rigs", type: "rent", price: 3500, sn: "DEMO-0013", seller: 2, note: "Πλήρες rig ώμου για ντοκιμαντέρ και εκδηλώσεις." },
  { name: "DEMO 128GB V90 memory cards, set of 3", cat: "Memory Cards & Readers", type: "sale", price: 7500, sn: "DEMO-0014", seller: 1, note: "Ταχείες κάρτες SD για 4K βίντεο. Μία φορά σε χρήση." },
  { name: "DEMO Spare battery pair and dual charger", cat: "Batteries & Chargers", type: "sale", price: 4500, sn: "DEMO-0015", seller: 0, note: "Δύο μπαταρίες με υγεία πάνω από 90% και διπλός φορτιστής." },
  { name: "DEMO Wireless remote shutter release", cat: "Remotes", type: "sale", price: 2500, sn: "DEMO-0016", seller: 2, note: "Εμβέλεια 80 μέτρα, με υποδοχή για πολλές μηχανές." },
  { name: "DEMO Vintage 85mm manual lens", cat: "Lenses", type: "trade", price: null, sn: "DEMO-0017", seller: 0, note: "Χειροκίνητος φακός δεκαετίας '70 με υπέροχο bokeh." },
  { name: "DEMO Camera hand grip", cat: "Grips", type: "sale", price: 3900, sn: "DEMO-0018", seller: 2, note: "Ergonomic λαβή με πλάκα Arca-compatible." },
];

// Equipment history shown on the listing page.
const history: Record<string, { action: "lent" | "rented" | "sold" | "traded" | "returned"; date: string; who: string }[]> = {
  "DEMO-0001": [{ action: "sold", date: "2025-03-14", who: "Μαρία Κ." }, { action: "returned", date: "2025-09-02", who: "Μαρία Κ." }],
  "DEMO-0003": [{ action: "rented", date: "2026-05-10", who: "Νίκος Π." }, { action: "returned", date: "2026-05-14", who: "Νίκος Π." }],
  "DEMO-0007": [{ action: "lent", date: "2026-02-01", who: "Ελένη Σ." }, { action: "returned", date: "2026-02-08", who: "Ελένη Σ." }],
  "DEMO-0010": [{ action: "rented", date: "2026-08-20", who: "Studio Δ." }, { action: "returned", date: "2026-08-23", who: "Studio Δ." }],
  "DEMO-0017": [{ action: "traded", date: "2024-11-05", who: "Γιώργος Α." }],
};

const tints = ["#bfe3ea", "#f9d5d0", "#cfe5d6", "#ffe39a"];

// Illustrated "photo": product art on a tinted backdrop. Variant 1 is a tilted close-up.
function renderPhotoSvg(kind: ArtKind, variant: number, tint: string): Buffer {
  const art = renderToStaticMarkup(createElement(ProductArt, { kind })).replace(
    "<svg ",
    variant === 0 ? '<svg x="300" y="170" width="1000" height="750" ' : '<svg x="-100" y="-60" width="1800" height="1350" ',
  );
  const shadow = variant === 0 ? '<ellipse cx="800" cy="990" rx="360" ry="26" fill="#231f20" opacity=".12"/>' : "";
  const transform = variant === 0 ? "" : ' transform="rotate(-5 800 600)"';
  return Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1200"><rect width="1600" height="1200" fill="${tint}"/>${shadow}<g${transform}>${art}</g></svg>`,
  );
}

// Local demo login for trying the app as a buyer/seller. Development data only: never seed production.
const demoLogin = { id: "demo-login", name: "Demo User", email: "demo@lenshub.local", password: "LensHub-Demo-2026" };

async function seedDemoLogin() {
  await db.insert(schema.user).values({ id: demoLogin.id, name: demoLogin.name, email: demoLogin.email, emailVerified: true }).onConflictDoNothing();
  await db.insert(schema.account)
    .values({ id: `${demoLogin.id}-credential`, accountId: demoLogin.id, providerId: "credential", userId: demoLogin.id, password: await hashPassword(demoLogin.password) })
    .onConflictDoNothing();
}

// A short buyer/seller chat so the messenger has something to show out of the box.
async function seedDemoConversation() {
  const [row] = await db
    .select({ listingId: schema.listing.id })
    .from(schema.listing)
    .innerJoin(schema.equipment, eq(schema.listing.equipmentId, schema.equipment.id))
    .where(eq(schema.equipment.serialNumber, "DEMO-0002"));
  if (!row) return;
  const [existing] = await db.select({ id: schema.conversation.id }).from(schema.conversation).where(eq(schema.conversation.listingId, row.listingId));
  if (existing) return;
  const [chat] = await db.insert(schema.conversation).values({ listingId: row.listingId, buyerId: demoLogin.id, sellerId: "demo-seller" }).returning();
  const ago = (hours: number) => new Date(Date.now() - hours * 3_600_000);
  const lines = [
    { from: demoLogin.id, body: "Γεια σου! Είναι ακόμα διαθέσιμος ο φακός 50mm;", at: ago(27) },
    { from: "demo-seller", body: "Γεια! Ναι, είναι διαθέσιμος και σε άριστη κατάσταση.", at: ago(26.5) },
    { from: "demo-seller", body: "Αν θες, μπορούμε να τον δούμε από κοντά.", at: ago(26.4) },
    { from: demoLogin.id, body: "Τέλεια. Μπορώ να περάσω αύριο το απόγευμα;", at: ago(3) },
    { from: "demo-seller", body: "Φυσικά, στις 18:00 στο κέντρο της Αθήνας.", at: ago(2.5) },
  ];
  await db.insert(schema.message).values(lines.map((l) => ({ conversationId: chat.id, senderId: l.from, body: l.body, createdAt: l.at, readAt: l.from === demoLogin.id ? l.at : null })));
}

async function main() {
  await db.insert(schema.category).values(categories.map((name) => ({ name, slug: slugify(name) }))).onConflictDoNothing();
  await db.insert(schema.user)
    .values(sellers.map((s) => ({ ...s, emailVerified: true })))
    .onConflictDoNothing();

  await seedDemoLogin();

  const cats = await db.select().from(schema.category);
  const catByName = (name: string) => cats.find((c) => c.name === name)!;

  let created = 0;
  let photos = 0;
  for (const [index, d] of demo.entries()) {
    const category = catByName(d.cat);
    let [equipment] = await db.select().from(schema.equipment).where(eq(schema.equipment.serialNumber, d.sn));
    if (!equipment) {
      [equipment] = await db.insert(schema.equipment).values({
        ownerId: sellers[d.seller].id, categoryId: category.id, name: d.name, serialNumber: d.sn,
        description: `Δεδομένα επίδειξης, όχι πραγματική αγγελία.\n${d.note}`, status: "listed",
      }).returning();
      await db.insert(schema.listing).values({ equipmentId: equipment.id, type: d.type, priceCents: d.price });
      const entries = history[d.sn] ?? [];
      if (entries.length) {
        await db.insert(schema.trackingEntry).values(
          entries.map((e) => ({ equipmentId: equipment.id, action: e.action, actionDate: e.date, recipient: e.who })),
        );
      }
      created++;
    }

    const existing = await db.select({ id: schema.equipmentImage.id }).from(schema.equipmentImage)
      .where(eq(schema.equipmentImage.equipmentId, equipment.id));
    if (existing.length === 0) {
      const kind = artKindFor(category.slug, d.name);
      for (const variant of [0, 1]) {
        const tint = tints[(index + variant * 2) % tints.length];
        const image = await processImage(await sharpPng(renderPhotoSvg(kind, variant, tint)));
        if (!image) throw new Error(`Could not render demo photo for ${d.sn}`);
        await putImage(`${equipment.id}/${variant}.webp`, image.full);
        await putImage(`${equipment.id}/${variant}-thumb.webp`, image.thumb);
        await db.insert(schema.equipmentImage).values({ equipmentId: equipment.id, storageKey: `${equipment.id}/${variant}`, position: variant });
        photos++;
      }
    }
  }
  await seedDemoConversation();
  console.log(`Seed complete: ${created} new listings, ${photos} new photos`);
  await sql.end();
}

// processImage accepts jpeg/png/webp only, so rasterise the SVG first.
async function sharpPng(svg: Buffer) {
  const sharp = (await import("sharp")).default;
  return sharp(svg).png().toBuffer();
}

main().catch(async (error) => {
  console.error(error);
  await sql.end();
  process.exit(1);
});
