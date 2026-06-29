import { NextResponse } from "next/server";
import { query, isDsql } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Live consistency proof, computed straight from the ledger on every request.
// These invariants hold by construction (every fill is a balanced double-entry),
// so the numbers below are real evidence — not an animation:
//   * ledger_imbalance: SUM of all trade ledger deltas must be exactly 0
//   * negative_balances: no account can ever go below 0
//   * cash_conserved: total cash == total deposits (nothing created/destroyed)
export async function GET() {
  const [agg] = await query<{
    trades: string;
    volume: string | null;
    ledger_imbalance: string;
    settlement_imbalance: string;
    negative_balances: string;
    total_cash: string;
    total_deposits: string;
    accounts: string;
  }>(
    `SELECT
       (SELECT COUNT(*) FROM fills)                                            AS trades,
       (SELECT COALESCE(SUM(price * qty), 0) FROM fills)                       AS volume,
       (SELECT COALESCE(SUM(delta), 0) FROM ledger_entries WHERE reason='trade')      AS ledger_imbalance,
       (SELECT COALESCE(SUM(delta), 0) FROM ledger_entries WHERE reason='settlement') AS settlement_imbalance,
       (SELECT COUNT(*) FROM accounts WHERE balance < 0)                       AS negative_balances,
       (SELECT COALESCE(SUM(balance), 0) FROM accounts)                        AS total_cash,
       (SELECT COALESCE(SUM(delta), 0) FROM ledger_entries WHERE reason='deposit')    AS total_deposits,
       (SELECT COUNT(*) FROM accounts)                                         AS accounts`,
  );

  const num = (s: string | null) => Number(s ?? 0);
  const ledgerImbalance = num(agg.ledger_imbalance);
  const settlementImbalance = num(agg.settlement_imbalance);
  const negativeBalances = num(agg.negative_balances);
  const totalCash = num(agg.total_cash);
  const totalDeposits = num(agg.total_deposits);
  const cashConserved = totalCash === totalDeposits;

  return NextResponse.json({
    backend: isDsql() ? "Aurora DSQL" : "PostgreSQL",
    checkedAt: new Date().toISOString(),
    trades: num(agg.trades),
    volumeCents: num(agg.volume),
    accounts: num(agg.accounts),
    ledgerImbalance, // must be 0
    settlementImbalance, // must be 0
    negativeBalances, // must be 0
    totalCash,
    totalDeposits,
    cashConserved, // must be true
    consistent:
      ledgerImbalance === 0 &&
      settlementImbalance === 0 &&
      negativeBalances === 0 &&
      cashConserved,
  });
}
