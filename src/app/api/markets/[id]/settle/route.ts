import { NextResponse } from "next/server";
import { settleMarket } from "@/lib/settle";
import type { Outcome } from "@/lib/match";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** POST /api/markets/[id]/settle { outcome: "yes" | "no" } */
export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const body = await req.json().catch(() => ({}));
  const outcome = body.outcome as Outcome;
  if (outcome !== "yes" && outcome !== "no") {
    return NextResponse.json({ error: "outcome must be yes|no" }, { status: 400 });
  }
  try {
    const result = await settleMarket(id, outcome);
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 400 });
  }
}
