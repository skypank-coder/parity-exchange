import { NextResponse } from "next/server";
import { currentUser } from "@/lib/accounts";
import { query } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GET /api/portfolio -> balance, positions, open orders for the session user. */
export async function GET() {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "no session" }, { status: 401 });

  const positions = await query(
    `SELECT p.market_id, p.outcome, p.qty, p.avg_price, m.question, m.status, m.outcome AS resolved
       FROM positions p JOIN markets m ON m.id = p.market_id
      WHERE p.user_id = $1 AND p.qty <> 0
      ORDER BY m.created_at DESC`,
    [user.id],
  );

  const openOrders = await query(
    `SELECT id, market_id, side, outcome, limit_price, qty, qty_filled, created_at
       FROM orders
      WHERE user_id = $1 AND status = 'open'
      ORDER BY created_at DESC`,
    [user.id],
  );

  return NextResponse.json({
    user: { id: user.id, handle: user.handle, balance: user.balance },
    positions,
    openOrders,
  });
}
