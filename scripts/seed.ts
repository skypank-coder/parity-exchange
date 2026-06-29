// Seed markets + house liquidity. Usage: npm run db:seed
try {
  process.loadEnvFile(".env.local");
} catch {
  /* rely on ambient env */
}

import { randomUUID } from "node:crypto";
import { getPool } from "../src/lib/db";
import { placeOrder } from "../src/lib/match";

const MARKETS = [
  { q: "Will it rain in Tokyo on July 1, 2026?", cat: "Weather" },
  { q: "Will BTC close above $150k by Dec 31, 2026?", cat: "Crypto" },
  { q: "Will Team A win the championship final?", cat: "Sports" },
];

async function main() {
  const pool = getPool();

  // House maker with deep funds.
  const house = randomUUID();
  await pool.query(`INSERT INTO users (id, handle, is_guest) VALUES ($1, 'House', false)`, [house]);
  await pool.query(`INSERT INTO accounts (user_id, balance) VALUES ($1, $2)`, [house, 100_000_000]);
  await pool.query(
    `INSERT INTO ledger_entries (id, user_id, delta, reason) VALUES ($1, $2, $3, 'deposit')`,
    [randomUUID(), house, 100_000_000],
  );

  for (const m of MARKETS) {
    const id = randomUUID();
    await pool.query(
      `INSERT INTO markets (id, question, category) VALUES ($1, $2, $3)`,
      [id, m.q, m.cat],
    );
    // A resting ladder around 50c — bids below, asks above (no self-cross).
    for (const px of [44, 46, 48]) {
      await placeOrder({ marketId: id, userId: house, side: "buy", outcome: "yes", limitPrice: px, qty: 50 });
    }
    for (const px of [52, 54, 56]) {
      await placeOrder({ marketId: id, userId: house, side: "sell", outcome: "yes", limitPrice: px, qty: 50 });
    }
    console.log("seeded market:", m.q);
  }

  await pool.end();
  console.log("Seed complete.");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
