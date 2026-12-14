import postgres from "postgres";

// Removes every account (and, through cascades, its gear and messages) created by the e2e run.
export default async function globalTeardown() {
  process.loadEnvFile?.(".env");
  const sql = postgres(process.env.DATABASE_URL!);
  await sql`delete from equipment where owner_id in (select id from "user" where email like 'e2e-%@lenshub.local')`;
  await sql`delete from "user" where email like 'e2e-%@lenshub.local'`;
  await sql.end();
}
