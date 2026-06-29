import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { query } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GET /api/markets -> list markets with a cheap last-trade price. */
export async function GET() {
  const markets = await query(
    `SELECT m.id, m.question, m.category, m.status, m.outcome, m.resolves_at,
            (SELECT price FROM fills f WHERE f.market_id = m.id
               ORDER BY f.created_at DESC LIMIT 1) AS last_price
       FROM markets m
      ORDER BY m.created_at DESC`,
  );
  return NextResponse.json({ markets });
}

/** POST /api/markets { question, category, resolves_at? } */
export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const question = String(body.question ?? "").trim();
  const category = String(body.category ?? "General").trim();
  if (!question) {
    return NextResponse.json({ error: "question is required" }, { status: 400 });
  }
  const id = randomUUID();
  await query(
    `INSERT INTO markets (id, question, category, resolves_at)
       VALUES ($1, $2, $3, $4)`,
    [id, question, category, body.resolves_at ?? null],
  );
  return NextResponse.json({ id }, { status: 201 });
}
