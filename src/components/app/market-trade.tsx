"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { pricec, qtyFmt, timeFmt } from "./format";
import { OrderTicket } from "./order-ticket";
import { SettlePanel } from "./settle-panel";

type Level = { price: number; qty: number };
type Trade = { price: number; qty: number; created_at: string };
type Book = {
  market: { id: string; question: string; category: string; status: string; outcome: string | null } | null;
  bids: Level[];
  asks: Level[];
  trades: Trade[];
};

export function MarketTrade({ marketId }: { marketId: string }) {
  const [book, setBook] = useState<Book | null>(null);
  const [notFound, setNotFound] = useState(false);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  const load = useCallback(async () => {
    try {
      const r = await fetch(`/api/markets/${marketId}/book`, { cache: "no-store" });
      const j = (await r.json()) as Book;
      if (!j.market) setNotFound(true);
      setBook(j);
    } catch {
      /* keep prior */
    }
  }, [marketId]);

  useEffect(() => {
    load();
    timer.current = setInterval(load, 1000);
    return () => {
      if (timer.current) clearInterval(timer.current);
    };
  }, [load]);

  if (notFound) {
    return (
      <div className="py-20 text-center">
        <p className="text-text-lo">Market not found.</p>
        <Link href="/markets" className="mt-3 inline-block text-sm text-signal hover:underline">
          ← Back to markets
        </Link>
      </div>
    );
  }

  const market = book?.market;
  const bids = book?.bids ?? [];
  const asks = book?.asks ?? [];
  const trades = book?.trades ?? [];
  const bestBid = bids[0]?.price ?? null;
  const bestAsk = asks[0]?.price ?? null;
  const last = trades[0]?.price ?? null;
  const mid =
    bestBid != null && bestAsk != null ? Math.round((bestBid + bestAsk) / 2) : null;
  const suggested = last ?? mid ?? 50;
  const maxQty = Math.max(1, ...bids.map((l) => l.qty), ...asks.map((l) => l.qty));
  const closed = market ? market.status !== "open" : false;

  return (
    <div>
      <Link href="/markets" className="text-xs text-text-lo hover:text-text-hi">
        ← Markets
      </Link>

      <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="rounded border border-line px-2 py-0.5 font-mono text-[10px] uppercase tracking-widest text-text-lo">
              {market?.category ?? "—"}
            </span>
            <span
              className={cn(
                "font-mono text-[10px] uppercase tracking-widest",
                market?.status === "settled"
                  ? "text-text-lo"
                  : market?.status === "resolving"
                    ? "text-signal"
                    : "text-up",
              )}
            >
              {(market?.status ?? "").toUpperCase()}
              {market?.outcome ? ` · resolved ${market.outcome.toUpperCase()}` : ""}
            </span>
          </div>
          <h1 className="mt-2 max-w-2xl text-xl font-medium leading-snug text-text-hi sm:text-2xl">
            {market?.question ?? "Loading…"}
          </h1>
        </div>
        <div className="text-right">
          <p className="text-[10px] uppercase tracking-widest text-text-lo">Last</p>
          <p className="num text-3xl text-signal">{last != null ? pricec(last) : "—"}</p>
        </div>
      </div>

      {market && !closed && (
        <div className="mt-5">
          <SettlePanel marketId={marketId} onSettled={load} />
        </div>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_360px] lg:items-start">
        {/* Order book + trades */}
        <div className="space-y-6">
          <div className="overflow-hidden rounded-lg border border-line bg-surface">
            <div className="flex items-center justify-between border-b border-line px-4 py-2.5 font-mono text-[11px] uppercase tracking-widest text-text-lo">
              <span>Order book · YES</span>
              <span className="flex items-center gap-1.5">
                <span className="inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-up" />
                live
              </span>
            </div>
            <div className="grid grid-cols-[1fr_auto_auto] gap-x-4 px-4 py-1.5 font-mono text-[10px] uppercase tracking-wider text-text-lo">
              <span>Price</span>
              <span className="text-right">Size</span>
              <span className="text-right">Depth</span>
            </div>

            <BookSide levels={[...asks].reverse()} maxQty={maxQty} side="ask" />
            <div className="flex items-baseline justify-between border-y border-line bg-ink/60 px-4 py-2">
              <span className="font-mono text-[10px] uppercase tracking-widest text-text-lo">
                Spread
              </span>
              <span className="num text-sm text-text-hi">
                {bestBid != null && bestAsk != null ? `${bestBid}¢ / ${bestAsk}¢` : "—"}
              </span>
            </div>
            <BookSide levels={bids} maxQty={maxQty} side="bid" />
            {bids.length === 0 && asks.length === 0 && (
              <p className="px-4 py-6 text-center text-sm text-text-lo">
                No resting orders yet — place one to open the book.
              </p>
            )}
          </div>

          <div className="overflow-hidden rounded-lg border border-line bg-surface">
            <div className="border-b border-line px-4 py-2.5 font-mono text-[11px] uppercase tracking-widest text-text-lo">
              Recent trades
            </div>
            {trades.length === 0 ? (
              <p className="px-4 py-6 text-center text-sm text-text-lo">No trades yet.</p>
            ) : (
              <ul className="divide-y divide-line/60">
                {trades.map((t, i) => (
                  <li
                    key={i}
                    className="grid grid-cols-3 px-4 py-1.5 font-mono text-xs"
                  >
                    <span className="text-signal">{pricec(t.price)}</span>
                    <span className="text-right text-text-hi">{qtyFmt(t.qty)}</span>
                    <span className="text-right text-text-lo">{timeFmt(t.created_at)}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Ticket */}
        <OrderTicket
          marketId={marketId}
          disabled={closed}
          suggestedPrice={suggested}
          onPlaced={load}
        />
      </div>
    </div>
  );
}

function BookSide({ levels, maxQty, side }: { levels: Level[]; maxQty: number; side: "ask" | "bid" }) {
  return (
    <ul>
      {levels.map((l) => {
        const pct = (l.qty / maxQty) * 100;
        return (
          <li
            key={l.price}
            className="relative grid grid-cols-[1fr_auto_auto] items-center gap-x-4 px-4 py-1.5 font-mono text-xs"
          >
            <span
              aria-hidden
              className={cn(
                "absolute inset-y-0 right-0",
                side === "ask" ? "bg-down/10" : "bg-up/10",
              )}
              style={{ width: `${pct}%` }}
            />
            <span className={cn("relative", side === "ask" ? "text-down" : "text-up")}>
              {pricec(l.price)}
            </span>
            <span className="relative text-right text-text-hi">{qtyFmt(l.qty)}</span>
            <span className="relative text-right text-text-lo">{pct.toFixed(0)}%</span>
          </li>
        );
      })}
    </ul>
  );
}
