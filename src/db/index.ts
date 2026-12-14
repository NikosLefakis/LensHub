import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

const globalForDb = globalThis as unknown as { pg?: ReturnType<typeof postgres> };

const client =
  globalForDb.pg ?? postgres(process.env.DATABASE_URL!, {
    // Serverless: one connection per instance; the pooled Neon URL (pgbouncer) cannot use prepared statements.
    max: process.env.VERCEL ? 1 : 10,
    prepare: !process.env.VERCEL,
  });
if (process.env.NODE_ENV !== "production") globalForDb.pg = client;

export const db = drizzle(client, { schema });
export { schema };
