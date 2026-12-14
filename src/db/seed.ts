// Development seed: categories (from the legacy schema) and clearly-marked DEMO listings.
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { eq } from "drizzle-orm";
import * as schema from "./schema";

const sql = postgres(process.env.DATABASE_URL!);
const db = drizzle(sql, { schema });

const categories = [
  "DSLR Cameras", "Mirrorless Cameras", "Lenses", "Tripods", "Supports & Rigs", "Lighting",
  "Memory Cards & Readers", "Action Camera Accessories", "Batteries & Chargers", "Remotes",
  "Viewfinders", "Adapters", "Grips", "Optics",
];
const slugify = (s: string) => s.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

async function main() {
  await db.insert(schema.category)
    .values(categories.map((name) => ({ name, slug: slugify(name) })))
    .onConflictDoNothing();

  const demoUserId = "demo-seller";
  await db.insert(schema.user)
    .values({ id: demoUserId, name: "Demo Seller", email: "demo-seller@lenshub.local", emailVerified: true })
    .onConflictDoNothing();

  const cats = await db.select().from(schema.category);
  const catId = (name: string) => cats.find((c) => c.name === name)!.id;

  const demo = [
    { name: "DEMO Mirrorless body, 24MP", cat: "Mirrorless Cameras", type: "sale" as const, price: 129000, sn: "DEMO-0001" },
    { name: "DEMO 50mm f/1.8 prime lens", cat: "Lenses", type: "sale" as const, price: 19900, sn: "DEMO-0002" },
    { name: "DEMO Carbon travel tripod", cat: "Tripods", type: "rent" as const, price: 1500, sn: "DEMO-0003" },
    { name: "DEMO LED panel light kit", cat: "Lighting", type: "rent" as const, price: 2500, sn: "DEMO-0004" },
    { name: "DEMO 70-200mm f/2.8 zoom lens", cat: "Lenses", type: "trade" as const, price: null, sn: "DEMO-0005" },
    { name: "DEMO Cinema cage and handles", cat: "Supports & Rigs", type: "sale" as const, price: 8900, sn: "DEMO-0006" },
  ];

  for (const d of demo) {
    const exists = await db.select({ id: schema.equipment.id }).from(schema.equipment)
      .where(eq(schema.equipment.serialNumber, d.sn));
    if (exists.length) continue;
    const [eq_] = await db.insert(schema.equipment).values({
      ownerId: demoUserId, categoryId: catId(d.cat), name: d.name, serialNumber: d.sn,
      description: "Demo data for development. Not a real listing.", status: "listed",
    }).returning();
    await db.insert(schema.listing).values({ equipmentId: eq_.id, type: d.type, priceCents: d.price });
  }
  console.log("Seed complete");
  await sql.end();
}
main();
