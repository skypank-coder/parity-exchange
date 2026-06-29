// Apply db/schema.sql. Usage: npm run db:migrate
// Works against plain Postgres (DATABASE_URL) or Aurora DSQL. DSQL creates
// indexes ASYNC; plain Postgres doesn't understand that keyword, so we strip it.
try {
  process.loadEnvFile(".env.local");
} catch {
  /* no .env.local — rely on ambient env */
}

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { getPool, isDsql } from "../src/lib/db";

async function main() {
  let sql = readFileSync(resolve(process.cwd(), "db/schema.sql"), "utf8");
  if (!isDsql()) sql = sql.replace(/CREATE INDEX ASYNC/g, "CREATE INDEX");

  const pool = getPool();
  console.log(`Applying schema (${isDsql() ? "Aurora DSQL" : "PostgreSQL"})...`);
  const statements = sql
    .split(/;\s*$/m)
    // drop whole-line comments inside each chunk, then trim
    .map((s) =>
      s
        .split("\n")
        .filter((line) => !line.trim().startsWith("--"))
        .join("\n")
        .trim(),
    )
    .filter(Boolean);
  for (const stmt of statements) {
    const label = stmt.split("\n")[0].slice(0, 70);
    try {
      await pool.query(stmt);
      console.log("  ok  ", label);
    } catch (err) {
      console.error("  FAIL", label, "\n       ", (err as Error).message);
      throw err;
    }
  }
  console.log("Schema applied.");
  await pool.end();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
