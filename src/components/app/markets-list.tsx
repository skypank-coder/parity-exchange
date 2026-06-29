"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { pricec } from "./format";
import { CreateMarket } from "./create-market";

type Market = {
  id: string;
  question: string;
  category: string;
  status: string;
  outcome: string | null;
  last_price: number | null;
};

export function MarketsList() {
  const [markets, setMarkets] = useState<Market[]>([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    try {
      const r = await fetch("/api/markets", { cache: "no-store" });
      const j = await r.json();
      setMarkets(j.markets ?? []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    const id = setInterval(load, 5000);
    return () => clearInterval(id);
  }, []);

  return (
    <div>
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-medium text-text-hi">Markets</h1>
          <p className="mt-1 text-sm text-text-lo">
            Binary YES/NO contracts. Every fill settles on the Aurora DSQL ledger.
          </p>
        </div>
        <CreateMarket onCreated={load} />
      </div>

      {loading && markets.length === 0 ? (
        <p className="num mt-10 text-sm text-text-lo">Loading…</p>
      ) : markets.length === 0 ? (
        <p className="mt-10 text-sm text-text-lo">No markets yet — create the first one.</p>
      ) : (
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {markets.map((m) => (
            <li key={m.id}>
              <Link
                href={`/markets/${m.id}`}
                className="group flex h-full flex-col justify-between rounded-lg border border-line bg-surface p-5 transition-colors hover:border-signal/40"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="rounded border border-line px-2 py-0.5 font-mono text-[10px] uppercase tracking-widest text-text-lo">
                    {m.category}
                  </span>
                  <span className="num text-2xl text-signal">
                    {m.last_price != null ? pricec(m.last_price) : "—"}
                  </span>
                </div>
                <p className="mt-5 leading-snug text-text-hi">{m.question}</p>
                <div className="mt-5 flex items-center justify-between border-t border-line pt-3 font-mono text-[11px]">
                  <span
                    className={
                      m.status === "settled"
                        ? "text-text-lo"
                        : m.status === "resolving"
                          ? "text-signal"
                          : "text-up"
                    }
                  >
                    {m.status.toUpperCase()}
                    {m.outcome ? ` · ${m.outcome.toUpperCase()}` : ""}
                  </span>
                  <span className="text-text-lo transition-colors group-hover:text-signal">
                    Trade →
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
