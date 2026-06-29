import { NextResponse } from "next/server";
import { currentUser } from "@/lib/accounts";
import { placeOrder, type Outcome, type Side } from "@/lib/match";
import { ConflictRetryExhausted } from "@/lib/tx";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** POST /api/orders { marketId, side, outcome, limitPrice, qty } */
export async function POST(req: Request) {
  const user = await currentUser();
  if (!user) {
    return NextResponse.json({ error: "no session — start as guest first" }, { status: 401 });
  }

  const body = await req.json().catch(() => ({}));
  try {
    const result = await placeOrder({
      marketId: String(body.marketId),
      userId: user.id,
      side: body.side as Side,
      outcome: body.outcome as Outcome,
      limitPrice: Number(body.limitPrice),
      qty: Number(body.qty),
    });
    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    if (err instanceof ConflictRetryExhausted) {
      return NextResponse.json(
        { error: "high contention — please retry" },
        { status: 409 },
      );
    }
    return NextResponse.json(
      { error: (err as Error).message ?? "order failed" },
      { status: 400 },
    );
  }
}
