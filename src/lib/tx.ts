// OCC retry wrapper for Aurora DSQL.
//
// DSQL uses optimistic concurrency control with snapshot isolation. When two
// concurrent transactions touch the same rows, one commit fails with
// SQLSTATE 40001 (serialization_failure). The correct response is to retry the
// WHOLE transaction with exponential backoff + jitter. Keep the body short so
// the conflict window stays narrow.
import type { PoolClient } from "pg";
import { getPool } from "./db";

const SERIALIZATION_FAILURE = "40001";
const MAX_ATTEMPTS = 5;
const BASE_DELAY_MS = 15;

export class ConflictRetryExhausted extends Error {
  constructor(public attempts: number, public lastError: unknown) {
    super(`DSQL OCC conflict not resolved after ${attempts} attempts`);
    this.name = "ConflictRetryExhausted";
  }
}

function isConflict(err: unknown): boolean {
  return (
    typeof err === "object" &&
    err !== null &&
    "code" in err &&
    (err as { code?: string }).code === SERIALIZATION_FAILURE
  );
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * Run `fn` inside a DSQL transaction, retrying the entire block on 40001.
 * Returns whatever `fn` returns. Throws ConflictRetryExhausted if it never
 * commits, or rethrows any non-conflict error immediately.
 */
export async function withTransaction<T>(
  fn: (client: PoolClient) => Promise<T>,
): Promise<T> {
  let lastError: unknown;

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    const client = await getPool().connect();
    try {
      await client.query("BEGIN");
      const result = await fn(client);
      await client.query("COMMIT");
      return result;
    } catch (err) {
      try {
        await client.query("ROLLBACK");
      } catch {
        /* connection may be unusable after a conflict; ignore */
      }
      if (!isConflict(err)) throw err;
      lastError = err;
      // exponential backoff with full jitter
      const ceiling = BASE_DELAY_MS * 2 ** (attempt - 1);
      await sleep(Math.random() * ceiling);
    } finally {
      client.release();
    }
  }

  throw new ConflictRetryExhausted(MAX_ATTEMPTS, lastError);
}
