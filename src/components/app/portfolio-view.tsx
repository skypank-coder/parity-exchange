"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { pricec, qtyFmt, usd } from "./format";
import { notifyRefresh, useSession } from "./use-session";

type Position = {
  market_id: string;
  outcome: string;
  qty: number;
  avg_price: string;
  question: string;
  status: string;
  resolved: string | null;
};
type OpenOrder = {
  id: string;
  market_id: string;
  side: string;
  outcome: string;
  limit_price: number;
  qty: number;
  qty_filled: number;
  created_at: string;
};

export function PortfolioView() {
  const { user, enterGuest, busy: sessionBusy } = useSession();
  const [data, setData] = useState<{ positions: Position[]; openOrders: OpenOrder[]; balance: number } | null>(null);
  const [cancelling, setCancelling] = useState<string | null>(null);

  const load = useCallback(async () => {
    const r = await fetch("/api/portfolio", { cache: "no-store" });
    if (!r.ok) {
      setData(null);
      return;
    }
    const j = await r.json();
    setData({ positions: j.positions ?? [], openOrders: j.openOrders ?? [], balance: j.user?.balance ?? 0 });
  }, []);

  useEffect(() => {
    if (!user) return;
    load();
    const id = setInterval(load, 3000);
    return () => clearInterval(id);
  }, [user, load]);

  async function cancel(orderId: string) {
    setCancelling(orderId);
    try {
      await fetch(`/api/orders/${orderId}`, { method: "DELETE" });
      notifyRefresh();
      await load();
    } finally {
      setCancelling(null);
    }
  }

  if (!user) {
    return (
      <div className="py-20 text-center">
        <h1 className="text-2xl font-medium text-text-hi">Portfolio</h1>
        <p className="mt-2 text-sm text-text-lo">Enter the exchange to see your balance and positions.</p>
        <button
          type="button"
          onClick={enterGuest}
          disabled={sessionBusy}
          className="mt-5 rounded-md bg-signal px-4 py-2 text-sm font-medium text-ink hover:opacity-90 disabled:opacity-50"
        >
          {sessionBusy ? "Entering…" : "Enter as guest"}
        </button>
      </div>
    );
  }

  const positions = data?.positions ?? [];
  const openOrders = data?.openOrders ?? [];

  return (
    <div>
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-medium text-text-hi">Portfolio</h1>
          <p className="mt-1 text-sm text-text-lo">
            {user.handle}
            {user.is_guest ? " · guest" : ""}
          </p>
        </div>
        <div className="text-right">
          <p className="text-[10px] uppercase tracking-widest text-text-lo">Cash balance</p>
          <p className="num text-3xl text-signal">{usd(user.balance)}</p>
        </div>
      </div>

      <section className="mt-8">
        <h2 className="font-mono text-[11px] uppercase tracking-widest text-text-lo">Positions</h2>
        {positions.length === 0 ? (
          <p className="mt-3 text-sm text-text-lo">No open positions.</p>
        ) : (
          <div className="mt-3 overflow-hidden rounded-lg border border-line">
            <table className="w-full text-sm">
              <thead className="bg-surface font-mono text-[10px] uppercase tracking-wider text-text-lo">
                <tr>
                  <th className="px-4 py-2 text-left">Market</th>
                  <th className="px-4 py-2 text-right">Side</th>
                  <th className="px-4 py-2 text-right">Qty</th>
                  <th className="px-4 py-2 text-right">Avg</th>
                  <th className="px-4 py-2 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line/60">
                {positions.map((p) => (
                  <tr key={`${p.market_id}-${p.outcome}`} className="bg-ink/30">
                    <td className="px-4 py-2.5">
                      <Link href={`/markets/${p.market_id}`} className="text-text-hi hover:text-signal">
                        {p.question}
                      </Link>
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      <span className={cn("num", p.qty >= 0 ? "text-up" : "text-down")}>
                        {p.qty >= 0 ? "LONG" : "SHORT"} {p.outcome.toUpperCase()}
                      </span>
                    </td>
                    <td className="num px-4 py-2.5 text-right text-text-hi">{qtyFmt(Math.abs(p.qty))}</td>
                    <td className="num px-4 py-2.5 text-right text-text-lo">
                      {pricec(Math.round(Number(p.avg_price)))}
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      <span
                        className={cn(
                          "num text-xs",
                          p.status === "settled" ? "text-text-lo" : "text-up",
                        )}
                      >
                        {p.status === "settled" ? `RESOLVED ${p.resolved?.toUpperCase()}` : "OPEN"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="mt-8">
        <h2 className="font-mono text-[11px] uppercase tracking-widest text-text-lo">Open orders</h2>
        {openOrders.length === 0 ? (
          <p className="mt-3 text-sm text-text-lo">No resting orders.</p>
        ) : (
          <ul className="mt-3 space-y-2">
            {openOrders.map((o) => (
              <li
                key={o.id}
                className="flex items-center justify-between rounded-lg border border-line bg-surface px-4 py-2.5 text-sm"
              >
                <span className="num">
                  <span className={o.side === "buy" ? "text-up" : "text-down"}>
                    {o.side.toUpperCase()} {o.outcome.toUpperCase()}
                  </span>{" "}
                  <span className="text-text-hi">
                    {qtyFmt(o.qty - o.qty_filled)} @ {pricec(o.limit_price)}
                  </span>
                  {o.qty_filled > 0 && <span className="text-text-lo"> ({o.qty_filled} filled)</span>}
                </span>
                <button
                  type="button"
                  onClick={() => cancel(o.id)}
                  disabled={cancelling === o.id}
                  className="rounded-md border border-line px-3 py-1 text-xs text-text-lo hover:border-down/50 hover:text-down disabled:opacity-50"
                >
                  {cancelling === o.id ? "…" : "Cancel"}
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
