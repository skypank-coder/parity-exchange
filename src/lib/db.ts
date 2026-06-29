// Database connection — dual mode.
//
//  * DATABASE_URL set   -> standard PostgreSQL (local Docker, RDS, Neon, …).
//                          This is the "runs live now" path. DSQL is Postgres-
//                          compatible, so the exact same app code targets it.
//  * else DSQL_ENDPOINT  -> Aurora DSQL via short-lived IAM auth token (prod).
//                          No hardcoded secrets; on Vercel the Marketplace
//                          integration federates OIDC -> IAM.
import { Pool, type PoolConfig } from "pg";
import { DsqlSigner } from "@aws-sdk/dsql-signer";

let pool: Pool | undefined;

// Env is read lazily (not at module load) so scripts can call
// process.loadEnvFile(".env.local") before the first connection.

/** True when the active backend is Aurora DSQL (vs. plain Postgres). */
export function isDsql(): boolean {
  return (
    !process.env.DATABASE_URL &&
    Boolean(process.env.DSQL_ENDPOINT && process.env.DSQL_REGION)
  );
}

function makePool(): Pool {
  const DATABASE_URL = process.env.DATABASE_URL;
  const endpoint = process.env.DSQL_ENDPOINT;
  const region = process.env.DSQL_REGION;
  const database = process.env.DSQL_DATABASE ?? "postgres";
  const user = process.env.DSQL_USER ?? "admin";

  // --- Standard Postgres (live dev / managed PG) ---
  if (DATABASE_URL) {
    const useSsl = /sslmode=require/.test(DATABASE_URL) || process.env.PGSSL === "1";
    return new Pool({
      connectionString: DATABASE_URL,
      ssl: useSsl ? { rejectUnauthorized: false } : undefined,
      max: 10,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 10_000,
    });
  }

  // --- Aurora DSQL (IAM token) ---
  if (!endpoint || !region) {
    throw new Error(
      "No database configured. Set DATABASE_URL for standard Postgres, or " +
        "DSQL_ENDPOINT + DSQL_REGION for Aurora DSQL.",
    );
  }
  const signer = new DsqlSigner({ hostname: endpoint, region });
  const config: PoolConfig = {
    host: endpoint,
    port: 5432,
    database,
    user,
    ssl: { rejectUnauthorized: true },
    password: async () =>
      user === "admin"
        ? signer.getDbConnectAdminAuthToken()
        : signer.getDbConnectAuthToken(),
    max: 10,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 10_000,
  };
  return new Pool(config);
}

/** Process-wide pool (reused across warm serverless invocations). */
export function getPool(): Pool {
  if (!pool) pool = makePool();
  return pool;
}

/** Fire-and-read a single query. */
export async function query<T = Record<string, unknown>>(
  text: string,
  params?: unknown[],
): Promise<T[]> {
  const res = await getPool().query(text, params as never[]);
  return res.rows as T[];
}
