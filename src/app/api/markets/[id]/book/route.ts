import { NextResponse } from "next/server";
import { query } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Read-only book + recent trades. Read path = zero commit latency, conflict
// free. The client polls this every ~400ms for realtime.
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const outcome = "yes"; // YES book; NO price = 100 - YES

  const levels = await query(
    `SELECT side, limit_price AS price, SUM(qty - qty_filled) AS qty
       FROM orders
      WHERE market_id = $1 AND outcome = $2 AND status = 'open'
      GROUP BY side, limit_price
      ORDER BY limit_price DESC`,
    [id, outcome],
  );

  const bids = levels
    .filter((l) => l.side === "buy")
    .map((l) => ({ price: Number(l.price), qty: Number(l.qty) }));
  const asks = levels
    .filter((l) => l.side === "sell")
    .map((l) => ({ price: Number(l.price), qty: Number(l.qty) }))
    .sort((a, b) => a.price - b.price);

  const trades = await query(
    `SELECT price, qty, created_at
       FROM fills WHERE market_id = $1
      ORDER BY created_at DESC LIMIT 30`,
    [id],
  );

  const market = (
    await query(
      `SELECT id, question, category, status, outcome FROM markets WHERE id = $1`,
      [id],
    )
  )[0];

  return NextResponse.json({ market, outcome, bids, asks, trades });
}
