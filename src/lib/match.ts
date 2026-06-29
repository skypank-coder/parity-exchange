// PARITY matching + ledger engine.  HAND-WRITTEN, isolated, unit-tested.
// Generators must not touch this file: correctness here is the whole project.
//
// Model: binary YES/NO contracts, continuous limit order book (CLOB), one book
// per market. Contracts settle at 100c (win) or 0c (lose). Prices are integer
// cents 1..99. A fill moves cash buyer -> seller and a contract seller -> buyer,
// so total cash is conserved on every trade (the "ledger nets to 0" proof).
import { randomUUID } from "node:crypto";
import type { PoolClient } from "pg";
import { withTransaction } from "./tx";

export type Side = "buy" | "sell";
export type Outcome = "yes" | "no";

export interface RestingOrder {
  id: string;
  user_id: string;
  side: Side;
  limit_price: number;
  qty: number;
  qty_filled: number;
  created_at: string;
}

export interface IncomingOrder {
  side: Side;
  outcome: Outcome;
  limit_price: number;
  qty: number;
}

export interface PlannedFill {
  maker_order_id: string;
  maker_user_id: string;
  price: number; // executes at the resting (maker) price
  qty: number;
}

export interface MatchPlan {
  fills: PlannedFill[];
  remaining: number; // taker qty left to rest on the book
}

const remainingOf = (o: RestingOrder) => o.qty - o.qty_filled;

/**
 * PURE price-time-priority matcher. No I/O. Given an incoming (taker) order and
 * the resting orders on the opposite side of the same outcome, compute the
 * fills and the leftover quantity. Sorting is done here so callers can pass
 * resting orders in any order and tests stay deterministic.
 *
 *   buy  crosses sells priced <= limit, cheapest first  (best ask)
 *   sell crosses buys  priced >= limit, highest first    (best bid)
 *   ties broken by created_at ascending (oldest = priority)
 */
export function matchCross(
  incoming: IncomingOrder,
  resting: RestingOrder[],
): MatchPlan {
  const opposite: Side = incoming.side === "buy" ? "sell" : "buy";

  const book = resting
    .filter((o) => o.side === opposite && remainingOf(o) > 0)
    .sort((a, b) => {
      const byPrice =
        incoming.side === "buy"
          ? a.limit_price - b.limit_price // asks: cheapest first
          : b.limit_price - a.limit_price; // bids: highest first
      if (byPrice !== 0) return byPrice;
      return a.created_at.localeCompare(b.created_at); // oldest first
    });

  const fills: PlannedFill[] = [];
  let remaining = incoming.qty;

  for (const maker of book) {
    if (remaining <= 0) break;
    const crosses =
      incoming.side === "buy"
        ? maker.limit_price <= incoming.limit_price
        : maker.limit_price >= incoming.limit_price;
    if (!crosses) break; // sorted by price => nothing further can cross

    const qty = Math.min(remaining, remainingOf(maker));
    fills.push({
      maker_order_id: maker.id,
      maker_user_id: maker.user_id,
      price: maker.limit_price,
      qty,
    });
    remaining -= qty;
  }

  return { fills, remaining };
}

// ---------------------------------------------------------------------------
// DSQL write layer
// ---------------------------------------------------------------------------

export interface PlaceOrderInput {
  marketId: string;
  userId: string;
  side: Side;
  outcome: Outcome;
  limitPrice: number;
  qty: number;
}

export interface PlaceOrderResult {
  orderId: string;
  status: "open" | "filled";
  filledQty: number;
  fills: { price: number; qty: number }[];
}

function assertValid(input: PlaceOrderInput): void {
  const { side, outcome, limitPrice, qty } = input;
  if (side !== "buy" && side !== "sell") throw new Error("invalid side");
  if (outcome !== "yes" && outcome !== "no") throw new Error("invalid outcome");
  if (!Number.isInteger(limitPrice) || limitPrice < 1 || limitPrice > 99)
    throw new Error("limit_price must be an integer 1..99");
  if (!Number.isInteger(qty) || qty <= 0) throw new Error("qty must be a positive integer");
}

/** Read-modify-write a signed position delta with a weighted avg price. */
async function applyPosition(
  client: PoolClient,
  userId: string,
  marketId: string,
  outcome: Outcome,
  signedQty: number,
  price: number,
): Promise<void> {
  const { rows } = await client.query(
    `SELECT qty, avg_price FROM positions
       WHERE user_id = $1 AND market_id = $2 AND outcome = $3`,
    [userId, marketId, outcome],
  );
  const prev = rows[0] ? { qty: rows[0].qty as number, avg: Number(rows[0].avg_price) } : null;
  const oldQty = prev?.qty ?? 0;
  const oldAvg = prev?.avg ?? 0;
  const newQty = oldQty + signedQty;

  // Weighted avg only when exposure grows in the same direction; on reduce/close
  // we keep the prior basis (realized P&L is not tracked at trade time).
  const growing = Math.sign(signedQty) === Math.sign(oldQty) || oldQty === 0;
  const newAvg = growing
    ? (Math.abs(oldQty) * oldAvg + Math.abs(signedQty) * price) /
      (Math.abs(oldQty) + Math.abs(signedQty))
    : oldAvg;

  await client.query(
    `INSERT INTO positions (user_id, market_id, outcome, qty, avg_price)
       VALUES ($1, $2, $3, $4, $5)
     ON CONFLICT (user_id, market_id, outcome)
       DO UPDATE SET qty = $4, avg_price = $5`,
    [userId, marketId, outcome, newQty, newAvg.toFixed(4)],
  );
}

/**
 * Place a limit order: match against the book, settle each fill atomically,
 * rest any remainder. The whole thing is one short DSQL transaction retried on
 * OCC conflict (40001). Cash is conserved per fill; the conditional debit makes
 * "no negative balance, no double-spend" hold atomically.
 */
export async function placeOrder(input: PlaceOrderInput): Promise<PlaceOrderResult> {
  assertValid(input);
  const { marketId, userId, side, outcome, limitPrice, qty } = input;

  return withTransaction(async (client) => {
    const opposite: Side = side === "buy" ? "sell" : "buy";

    const { rows: resting } = await client.query<RestingOrder>(
      `SELECT id, user_id, side, limit_price, qty, qty_filled, created_at::text
         FROM orders
        WHERE market_id = $1 AND outcome = $2 AND side = $3 AND status = 'open'
        ORDER BY limit_price ${side === "buy" ? "ASC" : "DESC"}, created_at ASC`,
      [marketId, outcome, opposite],
    );

    const plan = matchCross({ side, outcome, limit_price: limitPrice, qty }, resting);

    const orderId = randomUUID();
    const fills: { price: number; qty: number }[] = [];
    let filledQty = 0;

    for (const f of plan.fills) {
      const buyer = side === "buy" ? userId : f.maker_user_id;
      const seller = side === "buy" ? f.maker_user_id : userId;
      const cost = f.price * f.qty;

      // Atomic, conditional debit: cannot drive a balance negative.
      const debit = await client.query(
        `UPDATE accounts SET balance = balance - $2, updated_at = now()
           WHERE user_id = $1 AND balance >= $2`,
        [buyer, cost],
      );
      if (debit.rowCount === 0) {
        // Buyer can't fund this fill. If the buyer is the taker, stop; if it's a
        // resting maker, skip them and keep matching the rest of the book.
        if (buyer === userId) break;
        else continue;
      }
      await client.query(
        `UPDATE accounts SET balance = balance + $2, updated_at = now() WHERE user_id = $1`,
        [seller, cost],
      );

      const fillId = randomUUID();
      await client.query(
        `INSERT INTO fills (id, market_id, taker_order, maker_order, price, qty, taker_user, maker_user)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
        [fillId, marketId, orderId, f.maker_order_id, f.price, f.qty, userId, f.maker_user_id],
      );
      await client.query(
        `INSERT INTO ledger_entries (id, user_id, delta, reason, ref_id)
           VALUES ($1,$2,$3,'trade',$4),($5,$6,$7,'trade',$4)`,
        [randomUUID(), buyer, -cost, fillId, randomUUID(), seller, cost],
      );

      await applyPosition(client, buyer, marketId, outcome, f.qty, f.price);
      await applyPosition(client, seller, marketId, outcome, -f.qty, f.price);

      // Advance the maker order.
      await client.query(
        `UPDATE orders
            SET qty_filled = qty_filled + $2,
                status = CASE WHEN qty_filled + $2 >= qty THEN 'filled' ELSE 'open' END
          WHERE id = $1`,
        [f.maker_order_id, f.qty],
      );

      fills.push({ price: f.price, qty: f.qty });
      filledQty += f.qty;
    }

    const status: "open" | "filled" = filledQty >= qty ? "filled" : "open";
    await client.query(
      `INSERT INTO orders (id, market_id, user_id, side, outcome, limit_price, qty, qty_filled, status)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
      [orderId, marketId, userId, side, outcome, limitPrice, qty, filledQty, status],
    );

    return { orderId, status, filledQty, fills };
  });
}
