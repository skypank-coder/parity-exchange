"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Section } from "./section"
import { Reveal } from "./reveal"
import { MARKETS } from "@/lib/parity-data"

type LiveMarket = {
  id: string
  question: string
  category: string
  status: string
  last_price: number | null
}

// Live markets from the real exchange, with a graceful fallback to the static
// sample so the landing never renders empty.
export function LiveMarkets() {
  const [live, setLive] = useState<LiveMarket[] | null>(null)

  useEffect(() => {
    let alive = true
    const load = async () => {
      try {
        const r = await fetch("/api/markets", { cache: "no-store" })
        const j = await r.json()
        if (alive && Array.isArray(j.markets) && j.markets.length > 0) setLive(j.markets)
      } catch {
        /* keep fallback */
      }
    }
    load()
    const id = setInterval(load, 5000)
    return () => {
      alive = false
      clearInterval(id)
    }
  }, [])

  const items =
    live?.map((m) => ({
      key: m.id,
      href: `/markets/${m.id}`,
      category: m.category,
      question: m.question,
      cents: m.last_price,
      badge: m.status.toUpperCase(),
      isLive: true,
    })) ??
    MARKETS.map((m) => ({
      key: m.question,
      href: "/markets",
      category: m.category,
      question: m.question,
      cents: Math.round(m.yes * 100),
      badge: m.volume,
      isLive: false,
    }))

  return (
    <Section id="markets" name="Live Markets">
      <Reveal>
        <h2 className="max-w-2xl text-balance text-3xl font-medium leading-tight tracking-tight text-text-hi sm:text-4xl md:text-5xl">
          A sample of what&apos;s <span className="font-serif italic text-signal">open</span>.
        </h2>
      </Reveal>
      <Reveal delay={0.1}>
        <p className="mt-6 max-w-xl text-pretty leading-relaxed text-text-lo">
          {live
            ? "Live from the exchange — each card is a real market on the Aurora DSQL ledger. Tap in to trade."
            : "Every card is a market with a live YES price and rolling volume. Tap in to see the book."}
        </p>
      </Reveal>

      <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((m, i) => (
          <li key={m.key}>
            <Reveal delay={(i % 3) * 0.06} className="h-full">
              <Link
                href={m.href}
                className="group flex h-full w-full flex-col justify-between rounded-lg border border-line bg-surface p-5 text-left transition-colors hover:border-signal/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal focus-visible:ring-offset-2 focus-visible:ring-offset-ink"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="rounded border border-line px-2 py-0.5 font-mono text-[10px] uppercase tracking-widest text-text-lo">
                    {m.category}
                  </span>
                  <span className="font-mono text-2xl text-signal tabular">
                    {m.cents != null ? m.cents : "—"}
                    <span className="text-sm text-text-lo">¢</span>
                  </span>
                </div>
                <p className="mt-5 text-pretty leading-snug text-text-hi">{m.question}</p>
                <div className="mt-5 flex items-center justify-between border-t border-line pt-3 font-mono text-[11px] text-text-lo">
                  <span>{m.isLive ? m.badge : `24h vol ${m.badge}`}</span>
                  <span className="text-up transition-colors group-hover:text-signal">
                    {m.isLive ? "Trade →" : "YES"}
                  </span>
                </div>
              </Link>
            </Reveal>
          </li>
        ))}
      </ul>
    </Section>
  )
}
