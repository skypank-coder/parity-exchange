// Market settlement — the demo money-shot. Resolving a market pays every
// winning contract 100c and every losing contract 0c in one consistent
// transaction set: "instant global settlement, no overnight reconciliation."
//
// Contracts are conserved by construction (every fill is +qty buyer / -qty
// seller), so total payout nets to exactly 0 across all accounts.
import { randomUUID } from "node:crypto";
import type { Outcome } from "./match";
import { withTransaction } from "./tx";

export interface SettleResult {
  marketId: string;
  outcome: Outcome;
  positionsPaid: number;
  totalPayout: number;
}

export async function settleMarket(
  marketId: string,
  outcome: Outcome,
): Promise<SettleResult> {
  return withTransaction(async (client) => {
    const market = await client.query(
      `SELECT status FROM markets WHERE id = $1`,
      [marketId],
    );
    if (market.rowCount === 0) throw new Error("market not found");
    if (market.rows[0].status === "settled") throw new Error("market already settled");

    const { rows: positions } = await client.query(
      `SELECT user_id, outcome, qty FROM positions
         WHERE market_id = $1 AND qty <> 0`,
      [marketId],
    );

    let positionsPaid = 0;
    let totalPayout = 0;
    for (const p of positions) {
      const payout = (p.outcome === outcome ? 100 : 0) * (p.qty as number);
      if (payout !== 0) {
        await client.query(
          `UPDATE accounts SET balance = balance + $2, updated_at = now() WHERE user_id = $1`,
          [p.user_id, payout],
        );
        await client.query(
          `INSERT INTO ledger_entries (id, user_id, delta, reason, ref_id)
             VALUES ($1, $2, $3, 'settlement', $4)`,
          [randomUUID(), p.user_id, payout, marketId],
        );
        totalPayout += payout;
      }
      positionsPaid++;
    }

    // Cancel any resting orders and close the market.
    await client.query(
      `UPDATE orders SET status = 'cancelled' WHERE market_id = $1 AND status = 'open'`,
      [marketId],
    );
    await client.query(
      `UPDATE markets SET status = 'settled', outcome = $2 WHERE id = $1`,
      [marketId, outcome],
    );

    return { marketId, outcome, positionsPaid, totalPayout };
  });
}
