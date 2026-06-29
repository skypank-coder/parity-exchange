// Consistency proof — the demo money-shot.
// Fire many CONCURRENT, conflicting trades across markets, then verify the
// ledger nets to exactly 0, no balance went negative, and total cash is
// conserved. This is DSQL strong consistency under contention — not eventual.
//
// Usage: npm run db:migrate && npm run db:seed && npx tsx scripts/stress.ts
try {
  process.loadEnvFile(".env.local");
} catch {
  /* rely on ambient env */
}

import { randomUUID } from "node:crypto";
import { getPool } from "../src/lib/db";
import { placeOrder } from "../src/lib/match";

const TRADERS = 12;
const ORDERS_PER_TRADER = 18; // ~216 orders fired concurrently

async function main() {
  const pool = getPool();

  const markets = (await pool.query(`SELECT id FROM markets LIMIT 5`)).rows.map((r) => r.id as string);
  if (markets.length === 0) throw new Error("no markets — run db:seed first");

  // Snapshot total cash before.
  const before = Number((await pool.query(`SELECT COALESCE(SUM(balance),0) s FROM accounts`)).rows[0].s);

  // Mint funded traders.
  const traders: string[] = [];
  for (let i = 0; i < TRADERS; i++) {
    const id = randomUUID();
    await pool.query(`INSERT INTO users (id, handle, is_guest) VALUES ($1, $2, true)`, [id, `bot-${i}`]);
    await pool.query(`INSERT INTO accounts (user_id, balance) VALUES ($1, 50000)`, [id]);
    await pool.query(
      `INSERT INTO ledger_entries (id, user_id, delta, reason) VALUES ($1, $2, 50000, 'deposit')`,
      [randomUUID(), id],
    );
    traders.push(id);
  }
  const deposited = TRADERS * 50000;

  // Fire all orders concurrently -> maximal OCC contention per market.
  const jobs: Promise<unknown>[] = [];
  for (const t of traders) {
    for (let k = 0; k < ORDERS_PER_TRADER; k++) {
      const market = markets[Math.floor(Math.random() * markets.length)];
      const side = Math.random() < 0.5 ? "buy" : "sell";
      const limitPrice = side === "buy" ? 60 : 40; // aggressive -> crosses the book
      jobs.push(
        placeOrder({ marketId: market, userId: t, side, outcome: "yes", limitPrice, qty: 1 }).catch(
          () => undefined, // insufficient funds / no liquidity is fine
        ),
      );
    }
  }
  const t0 = Date.now();
  await Promise.all(jobs);
  const ms = Date.now() - t0;

  // ---- Invariants ----
  const after = Number((await pool.query(`SELECT COALESCE(SUM(balance),0) s FROM accounts`)).rows[0].s);
  const tradeSum = Number(
    (await pool.query(`SELECT COALESCE(SUM(delta),0) s FROM ledger_entries WHERE reason='trade'`)).rows[0].s,
  );
  const negatives = Number(
    (await pool.query(`SELECT COUNT(*) c FROM accounts WHERE balance < 0`)).rows[0].c,
  );
  const fills = Number((await pool.query(`SELECT COUNT(*) c FROM fills`)).rows[0].c);

  console.log("\n=== PARITY consistency proof ===");
  console.log(`orders fired      : ${jobs.length} concurrent across ${markets.length} markets in ${ms}ms`);
  console.log(`fills executed    : ${fills}`);
  console.log(`trade ledger sum  : ${tradeSum}   (must be 0)`);
  console.log(`cash before/after : ${before + deposited} / ${after}   (must be equal)`);
  console.log(`negative balances : ${negatives}   (must be 0)`);

  const ok = tradeSum === 0 && after === before + deposited && negatives === 0;
  console.log(ok ? "\nPASS — ledger nets to 0, no double-spend, strong consistency.\n" : "\nFAIL\n");

  await pool.end();
  process.exit(ok ? 0 : 1);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
