// User / account / session helpers. Guest sessions are the frictionless judge
// path: one click -> a funded demo account, no signup.
import { randomUUID } from "node:crypto";
import { cookies } from "next/headers";
import { getPool, query } from "./db";

export const SESSION_COOKIE = "parity_uid";
export const GUEST_STARTING_BALANCE = 100_000; // 1,000.00 credits (cents)

export interface SessionUser {
  id: string;
  handle: string;
  is_guest: boolean;
  balance: number;
}

const ADJECTIVES = ["Swift", "Calm", "Bold", "Lucid", "Prime", "Vivid", "Keen", "Sage"];
const NOUNS = ["Falcon", "Otter", "Quartz", "Comet", "Cedar", "Delta", "Onyx", "Vega"];
const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];

/** Create a guest user + funded account in one transaction, distinct rows. */
export async function createGuest(): Promise<SessionUser> {
  const id = randomUUID();
  const handle = `${pick(ADJECTIVES)}${pick(NOUNS)}-${id.slice(0, 4)}`;
  const client = await getPool().connect();
  try {
    await client.query("BEGIN");
    await client.query(
      `INSERT INTO users (id, handle, is_guest) VALUES ($1, $2, true)`,
      [id, handle],
    );
    await client.query(
      `INSERT INTO accounts (user_id, balance) VALUES ($1, $2)`,
      [id, GUEST_STARTING_BALANCE],
    );
    await client.query(
      `INSERT INTO ledger_entries (id, user_id, delta, reason) VALUES ($1, $2, $3, 'deposit')`,
      [randomUUID(), id, GUEST_STARTING_BALANCE],
    );
    await client.query("COMMIT");
  } catch (e) {
    await client.query("ROLLBACK").catch(() => {});
    throw e;
  } finally {
    client.release();
  }
  return { id, handle, is_guest: true, balance: GUEST_STARTING_BALANCE };
}

/**
 * Find-or-create a Parity user for a Google account. The id is derived
 * deterministically from the Google `sub`, so re-login returns the same user.
 * First login funds the account once (distinct rows, idempotent on conflict).
 */
export async function createOrGetGoogleUser(profile: {
  id: string;
  handle: string;
}): Promise<SessionUser> {
  const { id, handle } = profile;
  const client = await getPool().connect();
  try {
    await client.query("BEGIN");
    await client.query(
      `INSERT INTO users (id, handle, is_guest) VALUES ($1, $2, false)
         ON CONFLICT (id) DO NOTHING`,
      [id, handle],
    );
    const acct = await client.query(
      `INSERT INTO accounts (user_id, balance) VALUES ($1, $2)
         ON CONFLICT (user_id) DO NOTHING`,
      [id, GUEST_STARTING_BALANCE],
    );
    if (acct.rowCount && acct.rowCount > 0) {
      // Newly funded — record the opening deposit once.
      await client.query(
        `INSERT INTO ledger_entries (id, user_id, delta, reason) VALUES ($1, $2, $3, 'deposit')`,
        [randomUUID(), id, GUEST_STARTING_BALANCE],
      );
    }
    await client.query("COMMIT");
  } catch (e) {
    await client.query("ROLLBACK").catch(() => {});
    throw e;
  } finally {
    client.release();
  }
  const rows = await query<SessionUser>(
    `SELECT u.id, u.handle, u.is_guest, a.balance
       FROM users u JOIN accounts a ON a.user_id = u.id WHERE u.id = $1`,
    [id],
  );
  return rows[0];
}

/** Resolve the current session user from the cookie, or null. */
export async function currentUser(): Promise<SessionUser | null> {
  const jar = await cookies();
  const id = jar.get(SESSION_COOKIE)?.value;
  if (!id) return null;
  const rows = await query<SessionUser>(
    `SELECT u.id, u.handle, u.is_guest, a.balance
       FROM users u JOIN accounts a ON a.user_id = u.id
      WHERE u.id = $1`,
    [id],
  );
  return rows[0] ?? null;
}
