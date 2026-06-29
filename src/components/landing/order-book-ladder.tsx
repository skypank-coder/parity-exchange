"use client"

import { useEffect, useState } from "react"
import { useReducedMotion } from "framer-motion"
import { ORDER_BOOK } from "@/lib/parity-data"
import { AnimatedNumber } from "./animated-number"
import { cn } from "@/lib/utils"

function jitter(base: number, seed: number) {
  const x = Math.sin(seed * 12.9898) * 43758.5453
  const frac = x - Math.floor(x)
  return Math.max(120, Math.round(base * (0.6 + frac * 0.8)))
}

export function OrderBookLadder({ compact = false }: { compact?: boolean }) {
  const reduce = useReducedMotion()
  const [sizes, setSizes] = useState<number[]>(ORDER_BOOK.map((r) => r.size))
  const [last, setLast] = useState(0.665)

  useEffect(() => {
    if (reduce) return
    let n = 0
    const id = setInterval(() => {
      n += 1
      setSizes((prev) => prev.map((s, i) => jitter(ORDER_BOOK[i].size, n + i)))
      setLast(0.66 + (Math.sin(n * 0.7) * 0.5 + 0.5) * 0.02)
    }, 1400)
    return () => clearInterval(id)
  }, [reduce])

  const maxSize = Math.max(...sizes)
  const asks = ORDER_BOOK.filter((r) => r.side === "ask")
  const bids = ORDER_BOOK.filter((r) => r.side === "bid")

  return (
    <div className="overflow-hidden rounded-lg border border-line bg-surface/80 backdrop-blur-sm">
      <div className="flex items-center justify-between border-b border-line px-4 py-2.5 font-mono text-[11px] uppercase tracking-widest text-text-lo">
        <span>Fed cuts in March · YES</span>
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

      <Side rows={asks} sizes={sizes} offset={0} maxSize={maxSize} side="ask" compact={compact} />

      <div className="flex items-baseline justify-between border-y border-line bg-ink/60 px-4 py-2">
        <span className="font-mono text-[10px] uppercase tracking-widest text-text-lo">Last</span>
        <AnimatedNumber value={last} decimals={3} prefix="$" className="text-lg text-signal" />
      </div>

      <Side rows={bids} sizes={sizes} offset={asks.length} maxSize={maxSize} side="bid" compact={compact} />
    </div>
  )
}

function Side({
  rows,
  sizes,
  offset,
  maxSize,
  side,
  compact,
}: {
  rows: typeof ORDER_BOOK
  sizes: number[]
  offset: number
  maxSize: number
  side: "bid" | "ask"
  compact: boolean
}) {
  return (
    <ul>
      {rows.map((row, i) => {
        const size = sizes[offset + i]
        const pct = (size / maxSize) * 100
        return (
          <li
            key={row.price}
            className={cn(
              "relative grid grid-cols-[1fr_auto_auto] items-center gap-x-4 px-4 font-mono text-xs",
              compact ? "py-1" : "py-1.5",
            )}
          >
            <span
              aria-hidden
              className={cn(
                "absolute inset-y-0 right-0 transition-[width] duration-700 ease-out",
                side === "ask" ? "bg-down/10" : "bg-up/10",
              )}
              style={{ width: `${pct}%` }}
            />
            <span className={cn("relative", side === "ask" ? "text-down" : "text-up")}>
              {row.price.toFixed(2)}
            </span>
            <AnimatedNumber value={size} className="relative text-right text-text-hi" />
            <span className="relative text-right text-text-lo">{pct.toFixed(0)}%</span>
          </li>
        )
      })}
    </ul>
  )
}
